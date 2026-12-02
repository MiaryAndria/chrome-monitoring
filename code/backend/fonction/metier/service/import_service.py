import json
from datetime import datetime, timezone,timedelta

from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from datetime import datetime
from backend.utils.chrono import _aware, chrono, memo
from backend.fonction.metier.service.alerte_service import insertAlerte
from backend.fonction.metier.repository.evenement.evenement_statut import (
    insert_evenement_statut,
    get_statut_evenement,
)
def _appel_chrono(etapes, label, callback, *args):
    with chrono(label, etapes):
        return callback(*args)

from backend.fonction.conn.transaction import transaction
from backend.google_api.devices import get_credential, get_devices, get_telemetry_devices
from backend.google_api.print import extract_printers_from_telemetry
from backend.google_api.event import fetch_crash_sources, build_crash_incidents
from backend.fonction.metier.repository.devices import (
    insert_device,
    update_device,
    update_device_ram_total,
    get_device_by_device_id,
    device_filiale_exists,
    insert_device_filiale,
    insert_device_utilisateur_recent,
    get_derniere_observation,
    insert_device_utilisateur,
    get_or_create_type_appareil,
    get_map_devices,
    get_last_version,
    insert_device_version,
)
from backend.fonction.metier.repository.filiale import get_or_create_filiale
from backend.fonction.metier.repository.cpu import get_or_create_cpu, insert_cpu_device
from backend.fonction.metier.repository.disk import get_or_create_disk, insert_disk_device
from backend.fonction.metier.repository.statut import insert_device_statut, STATUT_GOOGLE_VERS_ID
from backend.fonction.metier.repository.rapport import (create_type_rapport,create_rapport_device,
    get_liste_type_rapport,insert_rapport_lot,
    init_default_types_rapport,
)
from backend.fonction.metier.repository.statut import (
    ID_STATUT_ACTIVE,
)

from backend.fonction.metier.repository.evenement import get_or_create_type_evenement, create_evenement_device
from backend.fonction.metier.repository.utilisateur_google import (
    get_or_create_filiale_utilisateur,
    get_or_create_utilisateur,
)
from backend.fonction.metier.repository.imprimante import insert_imprimante_device, get_or_create_imprimante, insert_imprimante_user
from backend.fonction.metier.repository.reseau import (
    get_or_create_reseau,insert_into_reseau_filiale,
    get_by_device_and_reseau,insert_device_reseau,
)
from backend.fonction.metier.repository.devices import get_utilisateur_recent_by_device
from backend.fonction.metier.repository.ram import insert_into_device_ram
from backend.utils.format_valeur import _to_int, format_bytes
from backend.utils.format_date import parse_date_safe, parse_google_datetime
from backend.core.cache import cache_invalidate_prefix

def _ajouter_erreur(suivi, etape, reference, message):
    if suivi is None:
        return
    suivi.setdefault("erreurs", []).append({
        "etape": etape,
        "reference": reference,
        "message": str(message),
    })

def _resoudre_ip_mac(d):
    networks = d.get("lastKnownNetwork", [])
    if networks and isinstance(networks, list) and len(networks) > 0:
        ip_adresse = networks[0].get("ipAddress")
    else:
        ip_adresse = None
    mac_adresse = d.get("macAddress") or d.get("ethernetMacAddress")
    return ip_adresse, mac_adresse

def _upsert_device(cur, d, model_nom, type_appareil_id, date_creation, ip_adresse, mac_adresse):
    device_id = d.get("deviceId")
    if get_device_by_device_id(cur, device_id):
        return update_device(cur,device_id,d.get("serialNumber"),
            model_nom,
            ip_adresse,mac_adresse,
        )
        
    return insert_device(cur,device_id,d.get("serialNumber"),model_nom,
        type_appareil_id,date_creation,
        ip_adresse,mac_adresse,
    )


def _enregistrer_version(cur, id_device, version):
    """Ajoute une ligne dans t_device_version uniquement si la version a change."""
    if not version:
        return
    derniere = get_last_version(cur, id_device)
    if derniere is None or derniere != version:
        insert_device_version(cur, id_device, version)

def _lier_reseau_device(cur, db_device_id, id_filiale, ip_adresse):
    if not id_filiale or not ip_adresse:
        return
    id_reseau = get_or_create_reseau(cur, ip_adresse)
    if id_reseau is None:
        return
    insert_into_reseau_filiale(cur, id_reseau, id_filiale)
    if get_by_device_and_reseau(cur, db_device_id, id_reseau) is None:
        insert_device_reseau(cur, db_device_id, id_reseau)

def _insertion_historique_device(cur, db_device_id, id_filiale, recent_users):
    """Historique des utilisateurs observes sur l'appareil.

    Une seule table : t_device_utilisateur_recent empile les observations.
    On n'ajoute une ligne que si le couple (device, utilisateur) n'a pas deja
    ete vu aujourd'hui, ce qui evite de gonfler la table a chaque
    synchronisation (toutes les 2 minutes) tout en gardant l'historique.
    """
    aujourdhui = datetime.now(timezone.utc).date()

    for user in recent_users or []:
        ru_email = (user.get("email") or "").strip()
        if not ru_email:
            continue
        ru_user_id = get_or_create_utilisateur(cur, ru_email)
        if ru_user_id is None:
            continue

        derniere = get_derniere_observation(cur, db_device_id, ru_user_id)
        if derniere is None or derniere.date() != aujourdhui:
            insert_device_utilisateur_recent(cur, db_device_id, ru_user_id)

        if id_filiale:
            get_or_create_filiale_utilisateur(cur, id_filiale, ru_user_id)

def insertion_device(cur, dvc_list, suivi=None):
    print("\n--- Ingestion des appareils ---")
    for d in dvc_list:
        device_id = d.get("deviceId")
        if not device_id:
            continue

        utilisateur_id = get_or_create_utilisateur(cur, d.get("annotatedUser") or "non_assigne@domaine.com")
        if utilisateur_id is None:
            continue

        model_nom = d.get("model", "Chromebook Inconnu")
        type_appareil_id = get_or_create_type_appareil(cur, model_nom)
        if type_appareil_id is None:
            continue

        ip_adresse, mac_adresse = _resoudre_ip_mac(d)
        date_creation = parse_date_safe(d.get("lastEnrollmentTime"))
        id_filiale = get_or_create_filiale(cur, d.get("orgUnitPath") or "organisation de base")
        status_google = d.get("status") or "UNKNOWN"

        try:
            db_device_id = _upsert_device(
                cur, d, model_nom, type_appareil_id, date_creation, ip_adresse, mac_adresse
            )
            if db_device_id:
                _enregistrer_version(cur, db_device_id, d.get("osVersion"))
                insert_device_utilisateur(cur, db_device_id, utilisateur_id)
                if id_filiale:
                    if not device_filiale_exists(cur, db_device_id, id_filiale):
                        insert_device_filiale(cur, db_device_id, id_filiale)
                    get_or_create_filiale_utilisateur(cur, id_filiale, utilisateur_id)
                    _lier_reseau_device(cur, db_device_id, id_filiale, ip_adresse)

                id_statut = STATUT_GOOGLE_VERS_ID.get(status_google)
                if id_statut is not None:
                    insert_device_statut(cur, db_device_id, id_statut)

                _insertion_historique_device(cur, db_device_id, id_filiale, d.get("recentUsers"))

            print(f" Device synchronisé : {device_id} [{status_google}]")
        except Exception as err:
            print(f" Erreur device {device_id}: {err}")
            _ajouter_erreur(suivi, "device", device_id, err)

def _extraire_infos_cpu(tel):
    cpu_model = None
    freq_max_proc = None
    cpu_architecture = None
    cpu_reports = tel.get("cpuInfo") or []
    if cpu_reports and isinstance(cpu_reports, list):
        cpu = cpu_reports[0] if isinstance(cpu_reports[0], dict) else {}
        cpu_model = cpu.get("model") or cpu.get("name") or cpu.get("cpuModel")
        freq_max_proc = _to_int(cpu.get("maxClockSpeedKhz")
            or cpu.get("maxClockSpeed")
            or cpu.get("frequencyKhz")
            or cpu.get("maxClockSpeedHz")
        )
        cpu_architecture = cpu.get("architecture") or cpu.get("architectureName")
    return cpu_model, freq_max_proc, cpu_architecture


def _extraire_infos_stockage(tel):
    disk_model = None
    disk_type = None
    disk_size = None
    disk_used = None
    disk_available = None
    disk_report_time = None
    storage_info = tel.get("storageInfo") or {}
    storage_reports = tel.get("storageStatusReport") or []

    if isinstance(storage_info, dict):
        disk_size = _to_int(
            storage_info.get("totalDiskBytes")
            or storage_info.get("totalStorageBytes")
            or storage_info.get("totalBytes")
        )
        disk_available = _to_int(
            storage_info.get("availableDiskBytes")
            or storage_info.get("freeDiskBytes")
            or storage_info.get("freeBytes")
        )

    if storage_reports and isinstance(storage_reports, list):
        storage_data = storage_reports[0]
        if isinstance(storage_data, dict):
            disk_report_time = parse_date_safe(storage_data.get("reportTime"))
            disks = storage_data.get("disk") or storage_data.get("disks") or []
            disk = disks[0] if isinstance(disks, list) and disks else {}
            if not disk_model:
                disk_model = disk.get("model") or disk.get("name")
            if not disk_type:
                disk_type = disk.get("type") or disk.get("diskType")
            if disk_size is None:
                disk_size = _to_int(disk.get("sizeBytes") or disk.get("totalBytes") or disk.get("size"))
            if disk_used is None:
                disk_used = _to_int(disk.get("usedBytes") or disk.get("usedSpaceBytes") or disk.get("storageUsedBytes"))
            if disk_available is None:
                disk_available = _to_int(
                    disk.get("availableBytes")
                    or disk.get("freeBytes")
                    or disk.get("availableSpaceBytes")
                )
    return disk_model, disk_type, disk_size, disk_used, disk_available, disk_report_time


def _enregistrer_disk_device(cur, get_disk, db_device_id, disk_model, disk_type,
                             disk_size, disk_used, disk_available, disk_report_time):
    if not (disk_model or disk_type or disk_size is not None):
        return

    disk_id = get_disk(cur, disk_model or "UNKNOWN", disk_type or "UNKNOWN")
    if not disk_id:
        return

    total_reel = disk_size if disk_size is not None else 0
    total_formater = format_bytes(total_reel)

    if disk_available is not None:
        disponible = max(disk_available, 0)
    elif disk_used is not None and total_reel is not None:
        disponible = max(total_reel - disk_used, 0)
    else:
        disponible = total_reel if total_reel is not None else None

    if disk_used is not None:
        utiliser = max(disk_used, 0)
    elif disponible is not None and total_reel is not None:
        utiliser = max(total_reel - disponible, 0)
    else:
        utiliser = None

    total_utiliser_formater = format_bytes(utiliser) if utiliser is not None else None
    disponible_formater = format_bytes(disponible) if disponible is not None else None

    insert_disk_device(cur,db_device_id,disk_id,disponible,disponible_formater,total_reel,total_formater,
        utiliser,total_utiliser_formater,disk_report_time or datetime.now(),
    )

def _inserer_releve_ram(cur, db_device_id, releve, ram_total, date_releve, suivi=None):
    releve_ram_total = _to_int(
        releve.get("totalRamBytes")
        or releve.get("totalMemoryBytes")
        or releve.get("ramTotalBytes")
        or (ram_total if ram_total is not None else None)
    )
    releve_ram_libre = _to_int(
        releve.get("systemRamFreeBytes")
        or releve.get("freeRamBytes")
        or releve.get("availableRamBytes")
        or releve.get("ramFreeBytes")
    )

    if releve_ram_total is None and ram_total is not None:
        releve_ram_total = ram_total

    if releve_ram_total is not None:
        releve = {**releve, "totalRamBytes": releve_ram_total}

    if releve_ram_total is not None and releve_ram_libre is not None:
        releve_ram_utiliser = max(releve_ram_total - releve_ram_libre, 0)
    else:
        releve_ram_utiliser = None

    if releve_ram_total is not None or releve_ram_libre is not None:
        try:
            insert_into_device_ram(cur,db_device_id,releve_ram_total,
                releve_ram_utiliser,releve_ram_libre,date_releve,
            )
        except Exception as e_ram:
            print(f"  [RAM] Erreur insertion device {db_device_id}: {e_ram}")
            _ajouter_erreur(suivi, "ram", db_device_id, e_ram)

    return releve


def _inserer_releve_cpu(cur, db_device_id, releve, default_cpu_id, date_releve, suivi=None):
    cpu_utilisation_pct = releve.get("cpuUtilizationPct")
    if cpu_utilisation_pct is None:
        return
    try:
        cpu_total_val = 100
        cpu_utiliser_val = float(cpu_utilisation_pct)
        cpu_libre_val = max(int(round(cpu_total_val - cpu_utiliser_val)), 0)
        insert_cpu_device(cur,db_device_id,default_cpu_id,
            cpu_utiliser_val,cpu_total_val,cpu_libre_val,date_releve,
        )
    except Exception as e_cpu:
        print(f"  [CPU] Erreur insertion device {db_device_id}: {e_cpu}")
        _ajouter_erreur(suivi, "cpu", db_device_id, e_cpu)

def insert_telemetry(cur, telemetry_devices_list, debut=None, suivi=None):
    print("\n--- Ingestion de la télémétrie ---")
    init_default_types_rapport(cur)
    types_rapport = get_liste_type_rapport(cur)
    if not types_rapport:
        print(" Aucun type de rapport disponible en base.")
        return

    debut = _aware(debut)

    # Caches valables pour cette synchro seulement
    get_cpu = memo(get_or_create_cpu)
    get_disk = memo(get_or_create_disk)

    map_devices = get_map_devices(cur)
    lignes = []   # relevés à insérer en lot

    for tel in telemetry_devices_list:
        tel_device_id = tel.get("deviceId")
        if not tel_device_id:
            continue

        db_device_id = map_devices.get(tel_device_id)
        if db_device_id is None:
            continue

        cpu_model, freq_max_proc, cpu_architecture = _extraire_infos_cpu(tel)

        ram_total = None
        memory_info = tel.get("memoryInfo") or {}
        if isinstance(memory_info, dict):
            ram_total = _to_int(
                memory_info.get("totalRamBytes")
                or memory_info.get("totalMemoryBytes")
                or memory_info.get("ramTotalBytes")
            )
            if ram_total is not None:
                update_device_ram_total(cur, db_device_id, ram_total)

        disk_model, disk_type, disk_size, disk_used, disk_available, disk_report_time = _extraire_infos_stockage(tel)

        default_cpu_id = None
        if cpu_model or cpu_architecture or freq_max_proc is not None:
            default_cpu_id = get_cpu(cur,cpu_model or "UNKNOWN",
                freq_max_proc,cpu_architecture or "UNKNOWN",
            )

        _enregistrer_disk_device(cur, get_disk, db_device_id, disk_model, disk_type,
            disk_size, disk_used, disk_available, disk_report_time,
        )

        for item in types_rapport:
            id_type_rapport, nom_type, cle_api = item[0], item[1], item[2]
            if not cle_api:
                continue
            liste_releve = tel.get(cle_api, [])
            if not liste_releve or not isinstance(liste_releve, list):
                continue
            for releve in liste_releve:
                date_releve = parse_date_safe(releve.get("reportTime")) or datetime.now()
                # Relevé plus ancien que la fenêtre : déjà inséré par une synchro précédente
                if debut is not None and _aware(date_releve) < debut:
                    continue

                if nom_type == 'MEMORY_STATUS':
                    releve = _inserer_releve_ram(cur, db_device_id, releve, ram_total, date_releve, suivi)
                elif nom_type == 'CPU_STATUS':
                    _inserer_releve_cpu(cur, db_device_id, releve, default_cpu_id, date_releve, suivi)

                lignes.append((db_device_id, id_type_rapport, date_releve, json.dumps(releve)))

    if lignes:
        insert_rapport_lot(cur, lignes)
    
def _enregistrer_imprimante_device(cur, p):
    device = get_device_by_device_id(cur, p.get("deviceId"))
    if not device:
        return
    id_device = device[0]

    imprimante = get_or_create_imprimante(
        cur,
        p.get("vid"),
        p.get("pid"),
        p.get("vendor"),
        p.get("model"),
    )
    if not imprimante:
        return

    id_imprimante = imprimante[0][0]
    if not insert_imprimante_device(cur, id_imprimante, id_device, p.get("lastSeen")):
        return

    utilisateur = get_utilisateur_recent_by_device(cur, id_device)
    if utilisateur:
        insert_imprimante_user(cur, id_imprimante, utilisateur[0], p.get("lastSeen"))


def insert_imprimante(cur, telemetry_devices_list, suivi=None):
    printers = extract_printers_from_telemetry(telemetry_devices_list)
    for p in printers:
        try:
            _enregistrer_imprimante_device(cur, p)
        except Exception as err:
            print(f"  [Imprimante] Erreur device {p.get('deviceId')}: {err}")
            _ajouter_erreur(suivi, "imprimante", p.get("deviceId"), err)


def _construire_details_evenement(crash):
    return {
        "incident_key": crash.get("incident_key"),
        "cause_class": crash.get("cause_class"),
        "cause_hint": crash.get("cause_hint"),
        "last_user": crash.get("lastUserBestGuess") or crash.get("lastUser"),
        "minutes_since_boot": crash.get("minutes_since_boot"),
        "activities_before_crash": crash.get("activities_before_crash"),
        "raw_events": crash.get("raw_events"),
        "crash_seq": crash.get("crash_seq"),
    }

def _enregistrer_evenement(cur, crash):
    device = get_device_by_device_id(cur, crash.get("deviceId"))
    if not device:
        return
    id_device = device[0]

    id_type_evenement = get_or_create_type_evenement(cur, crash.get("crashType", "UNKNOWN"))
    date_evenement = parse_google_datetime(crash.get("time") or crash.get("last_event_time"))
    if date_evenement is None:
        return

    details_json = json.dumps(_construire_details_evenement(crash), ensure_ascii=False)
    return create_evenement_device(cur, id_device, id_type_evenement, date_evenement, details_json)


def insert_event(cur, crashes_data, suivi=None):
    evenements = crashes_data.get("evenements", []) if isinstance(crashes_data, dict) else crashes_data
    ids = []
    for crash in evenements:
        if not crash.get("deviceId"):
            continue
        try:
            id_evenement = _enregistrer_evenement(cur, crash)
        except Exception as err:
            print(f"  [Événement] Erreur device {crash.get('deviceId')}: {err}")
            _ajouter_erreur(suivi, "evenement", crash.get("deviceId"), err)
            continue
        if id_evenement:
            ids.append(id_evenement)
    return ids

def _recuperer_donnees_google(credential, debut, etapes):
    with chrono("google_total_parallele", etapes):
        with ThreadPoolExecutor(max_workers=3) as pool:
            f_dev = pool.submit(_appel_chrono, etapes, "google_devices", get_devices, credential)
            f_tel = pool.submit(_appel_chrono, etapes, "google_telemetrie", get_telemetry_devices, credential)
            f_crash = pool.submit(_appel_chrono, etapes, "google_crashs",
                                  fetch_crash_sources, credential, debut)
            dvc_list = f_dev.result()
            telemetry_devices_list = f_tel.result()
            events, ctx = f_crash.result()
    return dvc_list, telemetry_devices_list, events, ctx

def _importer_en_bdd(cur, dvc_list, telemetry_devices_list, crashes_data, filtre_debut, etapes, suivi=None):
    with chrono("db_devices", etapes):
        insertion_device(cur, dvc_list, suivi)
    with chrono("db_telemetrie", etapes):
        insert_telemetry(cur, telemetry_devices_list, filtre_debut, suivi)
    with chrono("db_imprimantes", etapes):
        insert_imprimante(cur, telemetry_devices_list, suivi)
    with chrono("db_evenements", etapes):
        id_evenements = insert_event(cur, crashes_data, suivi)
        for id_evenement in id_evenements:
            if get_statut_evenement(cur, id_evenement) is None:
                insert_evenement_statut(cur, id_evenement, ID_STATUT_ACTIVE)

def synchroniser_tout(debut=None, fin=None, suivi=None):
    suivi = suivi if suivi is not None else {}
    etapes = suivi.setdefault("etapes_s", {})
    compteurs = suivi.setdefault("compteurs", {})

    print(" Démarrage de la synchronisation...")
    with chrono("google_credential", etapes):
        credential = get_credential()

    with transaction() as cur:
        if cur is None:
            raise RuntimeError("Connexion BDD impossible")

        dvc_list, telemetry_devices_list, events, ctx = _recuperer_donnees_google(credential, debut, etapes)

        with chrono("enrichissement_crashs", etapes):
            crashes_data = build_crash_incidents(events, ctx, dvc_list, telemetry_devices_list, debut)

        nb_dev = len(dvc_list) if isinstance(dvc_list, list) else 0
        nb_tel = len(telemetry_devices_list) if isinstance(telemetry_devices_list, list) else 0
        evenements = crashes_data.get("evenements", []) if isinstance(crashes_data, dict) else (crashes_data or [])
        compteurs.update({"devices": nb_dev, "telemetrie": nb_tel, "evenements": len(evenements)})

        # --- Dedup événements (décommenter pour nettoyer les doublons d'événements) ---
        filtre_debut = debut if debut is not None else datetime.now(timezone.utc) - timedelta(hours=24)
        # with chrono("db_dedup_evenement", etapes):
        #     nb_events = dedup_evenement_device(cur)

        _importer_en_bdd(cur, dvc_list, telemetry_devices_list, crashes_data, filtre_debut, etapes, suivi)
        insertAlerte(cur)

        # --- Backfill historique (décommenter si besoin de reconstituer CPU/RAM/DISK) ---
        # with chrono("db_backfill", etapes):
        #     nb_backfill = backfill_all_devices_history(cur)
        #     print(f"  Backfill terminé : {nb_backfill} lignes insérées (CPU + RAM + DISK)")

    cache_invalidate_prefix("devices:")
    cache_invalidate_prefix("events:")
    cache_invalidate_prefix("imprimantes:")
    cache_invalidate_prefix("filiales:")
    cache_invalidate_prefix("dashboard:")
    cache_invalidate_prefix("utilisateurs:")

    print("\n Synchronisation complète terminée et validée en BDD !")
    return nb_dev + nb_tel + len(evenements)

# def main():
#     try:
#         resultat = synchroniser_tout()
#         print(f"[import_service] Synchronisation terminée. Nombre de lignes traitées : {resultat}")
#         return resultat
#     except Exception as exc:
#         print(f"[import_service] Erreur lors de la synchronisation : {exc}")
#         raise

# if __name__ == "__main__":
#     main()
