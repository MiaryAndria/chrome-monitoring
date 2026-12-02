-- ==============================================================
-- Migration : t_device_utilisateur_recent devient historisee.
--
-- Une seule table remplace l'ancien couple
-- (t_device_utilisateur_recent + t_device_utilisateur_recent_historique) :
-- chaque ligne est une observation datee d'un utilisateur sur un appareil.
--
--   - "dernier utilisateur d'un appareil" = ORDER BY date_observation DESC LIMIT 1
--   - "historique"                        = toutes les lignes du couple
--
-- On remplace UNIQUE (id_device, id_utilisateur)
-- par          UNIQUE (id_device, id_utilisateur, date_observation).
--
-- A executer sur la BASE SERVEUR, backend arrete de preference.
-- Idempotent : peut etre rejoue sans risque.
-- ==============================================================

\set ON_ERROR_STOP on

BEGIN;

SET LOCAL lock_timeout = '30s';

-- 1) Recuperation de l'ancienne table d'historique (si elle existe encore).
CREATE TEMP TABLE tmp_hist ON COMMIT DROP AS
SELECT id_device, id_utilisateur, date_observation
FROM t_device_utilisateur_recent_historique
WHERE to_regclass('public.t_device_utilisateur_recent_historique') IS NOT NULL;

-- 2) Suppression de l'ancienne table d'historique (devenue inutile).
DROP TABLE IF EXISTS t_device_utilisateur_recent_historique;

-- 3) Remplacement de la contrainte UNIQUE sur la paire.
ALTER TABLE t_device_utilisateur_recent
    DROP CONSTRAINT IF EXISTS uq_device_utilisateur_recent;

ALTER TABLE t_device_utilisateur_recent
    DROP CONSTRAINT IF EXISTS t_device_utilisateur_recent_id_device_id_utilisateur_key;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'uq_device_utilisateur_recent_date'
          AND conrelid = 't_device_utilisateur_recent'::regclass
    ) THEN
        ALTER TABLE t_device_utilisateur_recent
        ADD CONSTRAINT uq_device_utilisateur_recent_date
        UNIQUE (id_device, id_utilisateur, date_observation);
    END IF;
END
$$;

-- 4) Reprise des anciennes lignes d'historique dans la table principale.
INSERT INTO t_device_utilisateur_recent (id_device, id_utilisateur, date_observation)
SELECT id_device, id_utilisateur, date_observation
FROM tmp_hist
ON CONFLICT (id_device, id_utilisateur, date_observation) DO NOTHING;

-- 5) Index de lecture (derniere observation, historique par utilisateur).
CREATE INDEX IF NOT EXISTS idx_t_device_utilisateur_recent_device_date
    ON t_device_utilisateur_recent (id_device, date_observation DESC);

CREATE INDEX IF NOT EXISTS idx_t_device_utilisateur_recent_user
    ON t_device_utilisateur_recent (id_utilisateur);

COMMIT;

ANALYZE t_device_utilisateur_recent;

-- Verification
SELECT COUNT(*) AS lignes_total FROM t_device_utilisateur_recent;
SELECT COUNT(*) AS couples_distincts FROM (
    SELECT id_device, id_utilisateur
    FROM t_device_utilisateur_recent
    GROUP BY id_device, id_utilisateur
) x;
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 't_device_utilisateur_recent'::regclass
  AND contype = 'u';
