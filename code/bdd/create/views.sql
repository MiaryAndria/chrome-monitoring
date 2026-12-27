-- ============================================================
-- VUES — Monitoring ChromeOS & Imprimantes
--
-- Fichier des vues SQL du projet.
-- À exécuter manuellement dans PostgreSQL avant le déploiement.
-- ============================================================

-- ------------------------------------------------------------
-- v_appareils_filtres
-- Ancienne vue des appareils, remplacée par v_device_detail.
-- Conservée en commentaire pour l'historique.
-- ------------------------------------------------------------
-- CREATE OR REPLACE VIEW v_appareils_filtres AS
-- WITH dernier_statut AS (
--     SELECT DISTINCT ON (ds.id_device)
--         ds.id_device,
--         ds.id_statut,
--         s.nom
--     FROM t_device_statut ds
--     JOIN t_statut s ON s.id = ds.id_statut
--     ORDER BY ds.id_device, ds.date DESC, ds.id DESC
-- ),
-- dernier_utilisateur AS (
--     SELECT DISTINCT ON (du.id_device)
--         du.id_device,
--         du.id_utilisateur,
--         u.email
--     FROM t_device_utilisateur du
--     JOIN t_utilisateur u ON u.id = du.id_utilisateur
--     ORDER BY du.id_device, du.id ASC
-- ),
-- utilisateurs_recents AS (
--     SELECT
--         dur.id_device,
--         array_agg(DISTINCT u.email) AS emails
--     FROM t_device_utilisateur_recent dur
--     JOIN t_utilisateur u ON u.id = dur.id_utilisateur
--     GROUP BY dur.id_device
-- ),
-- derniere_filiale AS (
--     SELECT DISTINCT ON (df.id_device)
--         df.id_device,
--         f.id AS id_filiale,
--         f.org_unit_path
--     FROM t_device_filiale df
--     JOIN t_filiale f ON f.id = df.id_filiale
--     ORDER BY df.id_device, df.id ASC
-- ),
-- dernier_cpu AS (
--     SELECT DISTINCT ON (dc.id_device)
--         dc.id_device,
--         c.cpu_model,
--         c.freq_max_proc,
--         c.cpu_architecture
--     FROM t_device_cpu dc
--     JOIN t_cpu c ON c.id = dc.id_cpu
--     ORDER BY dc.id_device, dc.date DESC, dc.id DESC
-- ),
-- dernier_disk AS (
--     SELECT DISTINCT ON (dd.id_device)
--         dd.id_device,
--         dd.total_reel,
--         dd.disponible,
--         dd.total_utiliser,
--         dk.model,
--         dk.type
--     FROM t_disk_device dd
--     JOIN t_disk dk ON dk.id = dd.id_disk
--     ORDER BY dd.id_device, dd.date DESC, dd.id DESC
-- ),
-- derniere_version AS (
--     SELECT DISTINCT ON (v.id_device)
--         v.id_device,
--         v.chromeos_version
--     FROM t_device_version v
--     ORDER BY v.id_device, v.date DESC, v.id DESC
-- )
-- SELECT
--     d.id,
--     d.device_id,
--     d.serial_number,
--     d.modele,
--     d.id_type_appareil,
--     ta.nom AS type_appareil,
--     dv.chromeos_version,
--     dv.chromeos_version AS chrome_version,
--     d.mac_adress,
--     d.ip_adress,
--     d.date_creation AS date,
--     d.ram_total,
--     du.id_utilisateur,
--     du.email AS utilisateur_email,
--     st.nom AS status,
--     fi.id_filiale,
--     fi.org_unit_path AS filiale,
--     ru.emails AS utilisateurs_recents,
--     cp.cpu_model,
--     cp.freq_max_proc AS cpu_freq_max,
--     cp.cpu_architecture,
--     di.total_reel AS disk_total,
--     di.disponible AS disk_free,
--     di.total_utiliser AS disk_used,
--     di.model AS disk_model,
--     di.type AS disk_type,
--     st.id_statut AS id_status
-- FROM t_device d
-- LEFT JOIN t_type_appareil ta ON ta.id = d.id_type_appareil
-- LEFT JOIN dernier_utilisateur du ON du.id_device = d.id
-- LEFT JOIN dernier_statut st ON st.id_device = d.id
-- LEFT JOIN derniere_filiale fi ON fi.id_device = d.id
-- LEFT JOIN utilisateurs_recents ru ON ru.id_device = d.id
-- LEFT JOIN dernier_cpu cp ON cp.id_device = d.id
-- LEFT JOIN dernier_disk di ON di.id_device = d.id
-- LEFT JOIN derniere_version dv ON dv.id_device = d.id;


-- ------------------------------------------------------------
-- v_evenements_avec_appareil
-- Rôle : événements avec leur type, leur appareil, leur filiale et leur dernier statut.
-- Tables : t_evenement_device, t_type_evenement, t_device, t_device_filiale,
--          t_filiale, t_evenement_statut.
-- Utilisée par : repository/evenement/evenement_device.py (liste, résolus, détail).
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_evenements_avec_appareil AS
WITH derniere_filiale AS (
    SELECT DISTINCT ON (df.id_device)
        df.id_device,
        f.id AS id_filiale,
        f.org_unit_path
    FROM t_device_filiale df
    JOIN t_filiale f ON f.id = df.id_filiale
    ORDER BY df.id_device, df.id ASC
)
SELECT
    ed.id,
    ed.date_evenement,
    ed.details,
    te.type AS type_evenement,
    d.id AS id_device,
    d.device_id,
    d.serial_number,
    d.modele,
    fi.id_filiale,
    fi.org_unit_path AS filiale,
    (
        SELECT s.id_statut
        FROM t_evenement_statut s
        WHERE s.id_evenement = ed.id
        ORDER BY s.date DESC NULLS LAST, s.id DESC
        LIMIT 1
    ) AS id_statut
FROM t_evenement_device ed
LEFT JOIN t_type_evenement te ON te.id = ed.id_type_evenement
LEFT JOIN t_device d ON d.id = ed.id_device
LEFT JOIN derniere_filiale fi ON fi.id_device = d.id;

-- ------------------------------------------------------------
-- v_tableau_de_bord_resume
-- Rôle : indicateurs agrégés du tableau de bord, renvoyés en une seule ligne.
-- Tables : t_device, t_device_statut, t_statut, t_type_appareil,
--          t_evenement_device, t_type_evenement, t_device_alerte,
--          t_device_alerte_statut, t_imprimante, t_filiale,
--          t_device_utilisateur_recent, t_utilisateur.
-- Utilisée par : repository/dashboard/dashboard.py (tableau de bord, GET /dashboard/summary).
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_tableau_de_bord_resume AS
WITH derniers_statuts AS (
    SELECT d.id AS id_device, ds.id_statut, s.nom
    FROM t_device d
    JOIN LATERAL (
        SELECT ds.id_statut
        FROM t_device_statut ds
        WHERE ds.id_device = d.id
        ORDER BY ds.date DESC, ds.id DESC
        LIMIT 1
    ) ds ON TRUE
    JOIN t_statut s ON s.id = ds.id_statut
),
derniers_statuts_alerte AS (
    SELECT da.id AS id_device_alerte,
           (
               SELECT das.id_statut
               FROM t_device_alerte_statut das
               WHERE das.id_device_alerte = da.id
               ORDER BY das.date DESC NULLS LAST, das.id DESC
               LIMIT 1
           ) AS id_statut,
           (
               SELECT s.nom
               FROM t_device_alerte_statut das
               JOIN t_statut s ON s.id = das.id_statut
               WHERE das.id_device_alerte = da.id
               ORDER BY das.date DESC NULLS LAST, das.id DESC
               LIMIT 1
           ) AS nom
    FROM t_device_alerte da
),
repartition_statuts AS (
    SELECT COALESCE(jsonb_object_agg(nom, nb), '{}'::jsonb) AS valeur
    FROM (
        SELECT nom, COUNT(*) AS nb
        FROM derniers_statuts
        WHERE id_statut IN (1, 2, 3, 4)
        GROUP BY nom
    ) t
),
repartition_types AS (
    SELECT COALESCE(jsonb_object_agg(nom, nb), '{}'::jsonb) AS valeur
    FROM (
        SELECT ta.nom, COUNT(*) AS nb
        FROM t_device d
        JOIN t_type_appareil ta ON ta.id = d.id_type_appareil
        GROUP BY ta.nom
    ) t
),
repartition_evenements AS (
    SELECT COALESCE(jsonb_object_agg(type, nb), '{}'::jsonb) AS valeur
    FROM (
        SELECT te.type, COUNT(*) AS nb
        FROM t_evenement_device ed
        JOIN t_type_evenement te ON te.id = ed.id_type_evenement
        GROUP BY te.type
    ) t
)
SELECT
    (SELECT COUNT(*) FROM t_device) AS nb_total_appareils,
    (SELECT COUNT(*) FROM derniers_statuts WHERE id_statut = 1) AS nb_actifs,
    (SELECT COUNT(*) FROM derniers_statuts
      WHERE id_statut IN (3, 4)) AS nb_indisponibles,
    (SELECT COUNT(*) FROM derniers_statuts WHERE id_statut = 2) AS nb_anomalie,
    (SELECT COUNT(DISTINCT da.id_device)
       FROM t_device_alerte da
      WHERE NOT EXISTS (
          SELECT 1
          FROM t_device_alerte_statut das
          WHERE das.id_device_alerte = da.id AND das.id_statut = 15
      )) AS nb_reparation,
    (SELECT COUNT(*) FROM t_evenement_device) AS nb_crashs,
    (SELECT COUNT(DISTINCT ed.details->>'incident_key')
       FROM t_evenement_device ed) AS nb_incidents,
    (SELECT COUNT(*) FROM t_imprimante) AS nb_imprimantes,
    (SELECT valeur FROM repartition_statuts) AS repartition_statuts,
    (SELECT valeur FROM repartition_types) AS repartition_types,
    (SELECT valeur FROM repartition_evenements) AS repartition_evenements,
    (SELECT COUNT(*) FROM derniers_statuts_alerte ) AS total_alerte,
    (SELECT COUNT(*) FROM derniers_statuts_alerte WHERE id_statut = 1) AS alerte_active,
    (SELECT COUNT(*) FROM derniers_statuts_alerte WHERE id_statut = 15) AS alerte_resolue,
    (SELECT COUNT(*) FROM t_filiale) AS nb_filiales,
    (SELECT COUNT(DISTINCT id_utilisateur) FROM t_device_utilisateur_recent) AS nb_utilisateurs_recents,
    (SELECT COUNT(*) FROM t_utilisateur) AS nb_utilisateurs;

-- ------------------------------------------------------------
-- v_imprimantes_filtrees
-- Rôle : imprimantes avec leur dernière date de détection.
-- Tables : t_imprimante, t_vendor, t_imprimante_device.
-- Utilisée par : repository/imprimante/imprimante.py (liste, recherche, filtres).
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_imprimantes_filtrees AS
SELECT i.id, i.vid, i.pid, v.vendor, i.nom,
       MAX(idv.date) AS derniere_detection
FROM t_imprimante i
LEFT JOIN t_vendor v ON v.id = i.id_vendor
LEFT JOIN t_imprimante_device idv ON idv.id_imprimante = i.id
GROUP BY i.id, i.vid, i.pid, v.vendor, i.nom;

-- ------------------------------------------------------------
-- VUES MÉTIER
--
-- Jointures et lectures complexes regroupées dans une vue.
-- Le code Python n'interroge que la vue.
-- ------------------------------------------------------------

-- ------------------------------------------------------------
-- v_seuil
-- Rôle : seuils avec leur type, leur catégorie, leur sens, leur limite et leur dernier statut.
-- Tables : t_seuil, t_type_seuil, t_categorie_type_seuil, t_seuil_statut.
-- Utilisée par : repository/seuil/seuil.py (liste, archives, détail, seuils actifs des alertes).
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_seuil AS
SELECT s.id,
       s.id_type_seuil,
       t.type,
       c.categorie,
       s.valeur,
       ds.date,
       t.sens,
       t.limite,
       ds.id_statut
FROM t_seuil s
JOIN t_type_seuil t ON t.id = s.id_type_seuil
JOIN t_categorie_type_seuil c ON c.id = t.id_categorie
LEFT JOIN LATERAL (
    SELECT ss.id_statut, ss.date
    FROM t_seuil_statut ss
    WHERE ss.id_seuil = s.id
    ORDER BY ss.date DESC, ss.id DESC
    LIMIT 1
) ds ON true;

-- ------------------------------------------------------------
-- v_configuration
-- Rôle : configurations avec leur type, leur catégorie, leur valeur et leur dernier statut.
-- Tables : t_configuration, t_type_configuration,
--          t_categorie_type_configuration, t_configuration_statut.
-- Utilisée par : repository/configuration/configuration.py (liste, archives, détail, lecture des paramètres).
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_configuration AS
SELECT c.id,
       c.id_type_configuration,
       t.type,
       cat.categorie,
       c.valeur,
       ds.date,
       ds.id_statut
FROM t_configuration c
JOIN t_type_configuration t ON t.id = c.id_type_configuration
JOIN t_categorie_type_configuration cat ON cat.id = t.id_categorie
LEFT JOIN LATERAL (
    SELECT cs.id_statut, cs.date
    FROM t_configuration_statut cs
    WHERE cs.id_configuration = c.id
    ORDER BY cs.date DESC, cs.id DESC
    LIMIT 1
) ds ON true;

-- ------------------------------------------------------------
-- v_comparaison
-- Rôle : comparaisons avec les numéros de série des deux appareils.
-- Tables : t_comparaison, t_device.
-- Utilisée par : repository/comparaison/comparaison.py (liste paginée, détail, export).
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_comparaison AS
SELECT c.id,
       c.id_device_a,
       c.id_device_b,
       c.id_type_comparaison,
       c.date_reference_a,
       c.date_reference_b,
       c.date_comparaison,
       c.resultat,
       c.version_a,
       c.version_b,
       da.serial_number AS device_a,
       db.serial_number AS device_b
FROM t_comparaison c
LEFT JOIN t_device da ON da.id = c.id_device_a
LEFT JOIN t_device db ON db.id = c.id_device_b;

-- ------------------------------------------------------------
-- v_statut_device
-- Rôle : statuts d'appareil : ACTIVE, DELINQUENT, DISABLED et DEPROVISIONED.
-- Tables : t_statut.
-- Utilisée par : repository/statut/statut.py (liste des statuts pour les filtres).
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_statut_device AS
SELECT id, nom
FROM t_statut
WHERE id IN (1, 2, 3, 4)
ORDER BY id ASC;

-- ------------------------------------------------------------
-- v_user
-- Rôle : utilisateurs avec leur rôle actif, le plus récent de t_user_role.
-- Tables : t_user, t_user_role, t_role.
-- Utilisée par : repository/user/user.py (authentification, connexion, gestion des comptes).
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_user AS
SELECT u.id,
       u.nom,
       u.email,
       u.mdp,
       (SELECT ur.id_role
        FROM t_user_role ur
        WHERE ur.id_user = u.id
        ORDER BY ur.date DESC, ur.id DESC
        LIMIT 1) AS id_role,
       (SELECT r2.role
        FROM t_user_role ur2
        JOIN t_role r2 ON r2.id = ur2.id_role
        WHERE ur2.id_user = u.id
        ORDER BY ur2.date DESC, ur2.id DESC
        LIMIT 1) AS role
FROM t_user u;

-- ------------------------------------------------------------
-- v_device_alerte
-- Rôle : alertes d'appareil avec la série, le type, l'utilisateur récent et le dernier statut.
-- Tables : t_device_alerte, t_device, t_alerte, t_device_utilisateur_recent,
--          t_utilisateur, t_device_alerte_statut.
-- Utilisée par : repository/alerte/device_alerte.py (alertes actives et résolues, notification, statistiques).
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_device_alerte AS
SELECT da.id,
       da.id_device,
       d.serial_number,
       tr.type,
       da.message,
       da.date,
       (
           SELECT u.email
           FROM t_device_utilisateur_recent ur
           JOIN t_utilisateur u ON u.id = ur.id_utilisateur
           WHERE ur.id_device = da.id_device
           ORDER BY ur.date_observation DESC
           LIMIT 1
       ) AS utilisateur_recent,
       (
           SELECT s.id_statut
           FROM t_device_alerte_statut s
           WHERE s.id_device_alerte = da.id
           ORDER BY s.date DESC NULLS LAST, s.id DESC
           LIMIT 1
       ) AS id_statut
FROM t_device_alerte da
JOIN t_device d ON d.id = da.id_device
JOIN t_alerte tr ON tr.id = da.id_alerte;

-- ------------------------------------------------------------
-- v_device_detail
-- Rôle : appareils enrichis : type, utilisateur, statut, filiale, dernier CPU,
--        disque et version.
-- Tables : t_device, t_type_appareil, t_device_utilisateur, t_utilisateur,
--          t_device_statut, t_statut, t_device_filiale, t_filiale,
--          t_device_utilisateur_recent, t_device_cpu, t_cpu, t_disk_device,
--          t_disk, t_device_version.
-- Utilisée par : repository/devices/devices.py (liste, appareils d'une filiale, détail).
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_device_detail AS
SELECT
    d.id,
    d.device_id,
    d.serial_number,
    d.modele,
    d.id_type_appareil,
    ta.nom AS type_appareil,
    v.chromeos_version,
    v.chromeos_version AS chrome_version,
    d.mac_adress,
    d.ip_adress,
    d.date_creation AS date,
    d.ram_total,
    du.id_utilisateur,
    du.email AS utilisateur_email,
    st.nom AS status,
    st.id_statut AS id_status,
    fi.id_filiale,
    fi.org_unit_path AS filiale,
    ru.emails AS utilisateurs_recents,
    cp.cpu_model,
    cp.freq_max_proc AS cpu_freq_max,
    cp.cpu_architecture,
    di.total_reel AS disk_total,
    di.disponible AS disk_free,
    di.total_utiliser AS disk_used,
    di.model AS disk_model,
    di.type AS disk_type
FROM t_device d
LEFT JOIN t_type_appareil ta ON ta.id = d.id_type_appareil
LEFT JOIN LATERAL (
    SELECT du.id_utilisateur, u.email
    FROM t_device_utilisateur du
    JOIN t_utilisateur u ON u.id = du.id_utilisateur
    WHERE du.id_device = d.id
    ORDER BY du.id ASC
    LIMIT 1
) du ON TRUE
LEFT JOIN LATERAL (
    SELECT ds.id_statut, s.nom
    FROM t_device_statut ds
    JOIN t_statut s ON s.id = ds.id_statut
    WHERE ds.id_device = d.id
    ORDER BY ds.date DESC, ds.id DESC
    LIMIT 1
) st ON TRUE
LEFT JOIN LATERAL (
    SELECT df.id_filiale, f.org_unit_path
    FROM t_device_filiale df
    JOIN t_filiale f ON f.id = df.id_filiale
    WHERE df.id_device = d.id
    ORDER BY df.id ASC
    LIMIT 1
) fi ON TRUE
LEFT JOIN LATERAL (
    SELECT array_agg(DISTINCT u2.email) AS emails
    FROM t_device_utilisateur_recent dur
    JOIN t_utilisateur u2 ON u2.id = dur.id_utilisateur
    WHERE dur.id_device = d.id
) ru ON TRUE
LEFT JOIN LATERAL (
    SELECT c.cpu_model, c.freq_max_proc, c.cpu_architecture
    FROM t_device_cpu dc
    JOIN t_cpu c ON c.id = dc.id_cpu
    WHERE dc.id_device = d.id
    ORDER BY dc.date DESC, dc.id DESC
    LIMIT 1
) cp ON TRUE
LEFT JOIN LATERAL (
    SELECT dd.total_reel, dd.disponible, dd.total_utiliser, dk.model, dk.type
    FROM t_disk_device dd
    JOIN t_disk dk ON dk.id = dd.id_disk
    WHERE dd.id_device = d.id
    ORDER BY dd.date DESC, dd.id DESC
    LIMIT 1
) di ON TRUE
LEFT JOIN LATERAL (
    SELECT dv.chromeos_version
    FROM t_device_version dv
    WHERE dv.id_device = d.id
    ORDER BY dv.date DESC, dv.id DESC
    LIMIT 1
) v ON TRUE;



-- ------------------------------------------------------------
-- v_synchronisation
-- Rôle : synchronisations avec leur statut, leurs dates, leur fenêtre et leur journal.
-- Tables : t_synchronisation_historique, t_statut_synchronisation, t_statut.
-- Utilisée par : repository/synchronisation/synchronisation_historique.py (historique, détail).
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_synchronisation AS
SELECT
    h.id, h.source, h.date_debut, h.date_fin,
    h.fenetre_debut, h.fenetre_fin, h.nb_lignes, h.message, h.journal,
    st.nom AS statut,
    d.date AS date_statut
FROM t_synchronisation_historique h
LEFT JOIN LATERAL (
    SELECT ss.id_statut, ss.date
    FROM t_statut_synchronisation ss
    WHERE ss.id_synchronisation = h.id
    ORDER BY ss.date DESC, ss.id DESC
    LIMIT 1
) d ON TRUE
LEFT JOIN t_statut st ON st.id = d.id_statut;
