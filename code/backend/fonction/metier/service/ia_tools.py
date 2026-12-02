from datetime import datetime, time, timedelta, timezone

from backend.fonction.conn.transaction import lecture
from backend.fonction.metier.repository.devices import (
    get_device_by_serial_number,
    get_device_by_device_id,
)
from backend.fonction.metier.repository.evenement import (
    count_evenements_device_period,
    get_last_event_date,
    get_bornes_evenements,
    count_evenements_periode,
    get_evenements_periode,
)
from backend.utils.config_db import get_int_configuration
from backend.fonction.metier.service.dashboard_service import get_summary
from backend.fonction.metier.service.filiale_service import get_all_filiales
from backend.fonction.metier.service.device_service import getDeviceDetail
from backend.fonction.metier.service.event_service import get_events_page
from backend.fonction.metier.service.alerte_service import getDeviceAlertesPage

# Schema des outils exposes a Gemini (function calling).
TOOL_DECLARATIONS = [
    {
        "name": "resume_parc",
        "description": (
            "Chiffres actuels du parc : nombre total d'appareils, actifs, indisponibles, "
            "anomalies, reparations, imprimantes, filiales, evenements, alertes actives et resolues. "
            "A utiliser des que la question porte sur des totaux ou des chiffres du parc."
        ),
        "parameters": {"type": "OBJECT", "properties": {}},
    },
    {
        "name": "liste_filiales",
        "description": (
            "Liste toutes les filiales (id et org_unit_path). "
            "A utiliser quand on demande combien il y a de filiales ou lesquelles."
        ),
        "parameters": {"type": "OBJECT", "properties": {}},
    },
    {
        "name": "info_device",
        "description": (
            "Fiche complete d'un appareil a partir de son numero de serie ou de son device_id Google : "
            "modele, adresse IP, adresse MAC, version ChromeOS, RAM, disque, CPU, statut, filiale, "
            "utilisateur recent. A utiliser quand on demande l'IP, le modele, l'etat ou les caracteristiques d'un appareil precis."
        ),
        "parameters": {
            "type": "OBJECT",
            "properties": {
                "serial_number": {
                    "type": "STRING",
                    "description": "Numero de serie de l'appareil (prioritaire).",
                },
                "device_id": {
                    "type": "STRING",
                    "description": "Identifiant Google de l'appareil, si le numero de serie est inconnu.",
                },
            },
        },
    },
    {
        "name": "evenements_device",
        "description": (
            "Evenements (crashes) d'un appareil : nombre sur les N derniers jours, date du dernier "
            "evenement et liste des derniers evenements avec leur type et leur cause. "
            "A utiliser quand on demande les evenements, incidents ou crashes d'un appareil."
        ),
        "parameters": {
            "type": "OBJECT",
            "properties": {
                "serial_number": {"type": "STRING", "description": "Numero de serie de l'appareil."},
                "jours": {
                    "type": "INTEGER",
                    "description": "Fenetre en jours pour compter les evenements (30 par defaut).",
                },
            },
            "required": ["serial_number"],
        },
    },
    {
        "name": "alertes_device",
        "description": (
            "Alertes actives d'un appareil (type, message, date). "
            "A utiliser quand on demande les alertes d'un appareil precis."
        ),
        "parameters": {
            "type": "OBJECT",
            "properties": {
                "serial_number": {"type": "STRING", "description": "Numero de serie de l'appareil."},
            },
            "required": ["serial_number"],
        },
    },
    {
        "name": "retention_evenements",
        "description": (
            "Etat reel de la conservation des evenements dans la base : duree de retention configuree "
            "en jours, date limite de purge qui en decoule, et bornes reelles (evenement le plus ancien, "
            "le plus recent, nombre total). A utiliser des qu'on demande si des evenements d'une date "
            "precise existent encore, ou depuis quand les donnees remontent. Ne jamais repondre de memoire."
        ),
        "parameters": {"type": "OBJECT", "properties": {}},
    },
    {
        "name": "evenements_periode",
        "description": (
            "Compte et liste les evenements de tout le parc entre deux dates (format AAAA-MM-JJ). "
            "A utiliser quand on demande s'il y a des evenements a une date ou sur une periode donnee, "
            "pour l'ensemble des appareils."
        ),
        "parameters": {
            "type": "OBJECT",
            "properties": {
                "date_debut": {
                    "type": "STRING",
                    "description": "Date de debut incluse, format AAAA-MM-JJ.",
                },
                "date_fin": {
                    "type": "STRING",
                    "description": "Date de fin incluse, format AAAA-MM-JJ.",
                },
            },
            "required": ["date_debut", "date_fin"],
        },
    },
    {
        "name": "dernieres_alertes",
        "description": (
            "Liste des dernieres alertes actives toutes filiales confondues. "
            "A utiliser quand on demande les alertes recentes sans preciser d'appareil."
        ),
        "parameters": {
            "type": "OBJECT",
            "properties": {
                "limite": {
                    "type": "INTEGER",
                    "description": "Nombre maximum d'alertes a retourner (10 par defaut).",
                },
            },
        },
    },
]


def _resoudre_id_device(serial_number=None, device_id=None):
    """Retourne l'id interne du device a partir du serial ou du device_id Google."""
    with lecture() as cur:
        if cur is None:
            return None, None
        row = None
        if serial_number:
            row = get_device_by_serial_number(cur, serial_number)
        if row is None and device_id:
            row = get_device_by_device_id(cur, device_id)
        if row is None:
            return None, None
        return row[0], row


def _tool_resume_parc(_args):
    return get_summary() or {}


def _tool_liste_filiales(_args):
    filiales = get_all_filiales() or []
    return {
        "total": len(filiales),
        "filiales": [
            {"id": f[0], "org_unit_path": f[1]}
            for f in filiales
        ],
    }


def _tool_info_device(args):
    serial_number = (args.get("serial_number") or "").strip()
    device_id = (args.get("device_id") or "").strip()
    if not serial_number and not device_id:
        return {"erreur": "Indiquez un numero de serie ou un device_id."}

    id_device, _ = _resoudre_id_device(serial_number, device_id)
    if id_device is None:
        return {"erreur": "Appareil introuvable pour ce numero de serie / device_id."}

    detail = getDeviceDetail(id_device)
    if detail is None:
        return {"erreur": "Appareil introuvable."}

    return {
        "id": detail.get("id"),
        "serial_number": detail.get("serial_number"),
        "device_id": detail.get("id_device"),
        "modele": detail.get("modele"),
        "type_appareil": detail.get("type_appareil"),
        "statut": detail.get("status"),
        "ip_adress": detail.get("ip_adress"),
        "mac_adress": detail.get("mac_adress"),
        "chromeos_version": detail.get("chromeos_version"),
        "chrome_version": detail.get("chrome_version"),
        "ram_total": detail.get("ram_total_label"),
        "disk_total": detail.get("disk_total_label"),
        "disk_free": detail.get("disk_free_label"),
        "cpu_model": detail.get("cpu_model"),
        "cpu_architecture": detail.get("cpu_architecture"),
        "filiale": detail.get("filiale"),
        "utilisateur_recent": detail.get("utilisateur_email"),
        "date": detail.get("date"),
    }


def _tool_evenements_device(args):
    serial_number = (args.get("serial_number") or "").strip()
    jours = args.get("jours")
    try:
        jours = int(jours) if jours is not None else 30
    except (TypeError, ValueError):
        jours = 30

    id_device, row = _resoudre_id_device(serial_number)
    if id_device is None:
        return {"erreur": "Appareil introuvable pour ce numero de serie."}

    with lecture() as cur:
        if cur is None:
            return {"erreur": "Base de donnees indisponible."}
        total_periode = count_evenements_device_period(cur, id_device, jours)
        dernier = get_last_event_date(cur, id_device)

    page = get_events_page(page=1, page_size=10, recherche=serial_number)
    items = []
    for ev in (page.get("items") or [])[:10]:
        items.append({
            "id": ev.get("id"),
            "date_evenement": ev.get("date_evenement"),
            "type_evenement": ev.get("type_evenement"),
            "cause_class": ev.get("cause_class"),
            "crash_seq": ev.get("crash_seq"),
        })

    return {
        "serial_number": serial_number,
        "nb_evenements_sur_periode": total_periode,
        "periode_jours": jours,
        "dernier_evenement": str(dernier) if dernier else None,
        "derniers_evenements": items,
    }


def _tool_alertes_device(args):
    serial_number = (args.get("serial_number") or "").strip()
    id_device, _ = _resoudre_id_device(serial_number)
    if id_device is None:
        return {"erreur": "Appareil introuvable pour ce numero de serie."}

    page = getDeviceAlertesPage(page=1, page_size=20, search=serial_number)
    items = []
    for a in (page.get("items") or [])[:20]:
        items.append({
            "id": a.get("id"),
            "type": a.get("type"),
            "message": a.get("message"),
            "date": a.get("date"),
        })
    return {
        "serial_number": serial_number,
        "total": page.get("total", len(items)),
        "alertes": items,
    }


def _parse_jour(valeur):
    try:
        return datetime.strptime(str(valeur).strip(), "%Y-%m-%d")
    except (TypeError, ValueError):
        return None


def _tool_retention_evenements(_args):
    jours = get_int_configuration("CONFIGURATION_SUPPRESSION", 30)
    maintenant = datetime.now(timezone.utc)
    limite_purge = maintenant - timedelta(days=jours)

    with lecture() as cur:
        if cur is None:
            return {"erreur": "Base de donnees indisponible."}
        bornes = get_bornes_evenements(cur)

    return {
        "retention_configuree_jours": jours,
        "date_limite_purge": limite_purge.date().isoformat(),
        "purge_automatique": True,
        "evenement_le_plus_ancien": str(bornes[0]) if bornes and bornes[0] else None,
        "evenement_le_plus_recent": str(bornes[1]) if bornes and bornes[1] else None,
        "nb_evenements_en_base": bornes[2] if bornes else 0,
    }


def _tool_evenements_periode(args):
    debut = _parse_jour(args.get("date_debut"))
    fin = _parse_jour(args.get("date_fin"))
    if debut is None or fin is None:
        return {"erreur": "Dates invalides : utilisez le format AAAA-MM-JJ."}

    date_debut = datetime.combine(debut.date(), time.min, tzinfo=timezone.utc)
    date_fin = datetime.combine(fin.date(), time.max, tzinfo=timezone.utc)

    with lecture() as cur:
        if cur is None:
            return {"erreur": "Base de donnees indisponible."}
        total = count_evenements_periode(cur, date_debut, date_fin)
        lignes = get_evenements_periode(cur, date_debut, date_fin, limit=20) if total else []

    evenements = []
    for ligne in lignes:
        evenements.append({
            "id": ligne.get("id"),
            "date_evenement": str(ligne.get("date_evenement")) if ligne.get("date_evenement") else None,
            "type_evenement": ligne.get("type_evenement"),
            "serial_number": ligne.get("serial_number"),
            "modele": ligne.get("modele"),
            "filiale": ligne.get("filiale"),
        })

    return {
        "date_debut": debut.date().isoformat(),
        "date_fin": fin.date().isoformat(),
        "nb_evenements": total,
        "apercu": evenements,
    }


def _tool_dernieres_alertes(args):
    limite = args.get("limite")
    try:
        limite = int(limite) if limite is not None else 10
    except (TypeError, ValueError):
        limite = 10
    limite = max(1, min(limite, 50))

    page = getDeviceAlertesPage(page=1, page_size=limite)
    items = []
    for a in (page.get("items") or []):
        items.append({
            "id": a.get("id"),
            "serial_number": a.get("serial_number"),
            "type": a.get("type"),
            "message": a.get("message"),
            "date": a.get("date"),
        })
    return {"total": page.get("total", len(items)), "alertes": items}


_DISPATCH = {
    "resume_parc": _tool_resume_parc,
    "liste_filiales": _tool_liste_filiales,
    "info_device": _tool_info_device,
    "evenements_device": _tool_evenements_device,
    "alertes_device": _tool_alertes_device,
    "dernieres_alertes": _tool_dernieres_alertes,
    "retention_evenements": _tool_retention_evenements,
    "evenements_periode": _tool_evenements_periode,
}


def executer_outil(nom, args):
    """Execute l'outil demande par le modele et renvoie un dict serialisable."""
    fonction = _DISPATCH.get(nom)
    if fonction is None:
        return {"erreur": f"Outil inconnu : {nom}"}
    try:
        return fonction(args or {})
    except Exception as e:
        return {"erreur": f"Echec de l'outil {nom} : {e}"}
