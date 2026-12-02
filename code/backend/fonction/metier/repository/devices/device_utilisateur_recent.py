from backend.fonction.metier.repository.utilisateur_google import get_utilisateur_by_id

def get_dernier_utilisateur_device(cur,id_device):
    cur.execute(
        """
        SELECT * FROM t_device_utilisateur_recent
        WHERE id_device = %s
        ORDER BY date_observation DESC
        LIMIT 1
        """,(id_device,)
    )
    result = cur.fetchone()
    return result


def get_derniere_observation(cur, id_device, id_utilisateur):
    cur.execute(
        """
        SELECT date_observation
        FROM t_device_utilisateur_recent
        WHERE id_device = %s AND id_utilisateur = %s
        ORDER BY date_observation DESC
        LIMIT 1
        """,
        (id_device, id_utilisateur),
    )
    row = cur.fetchone()
    return row[0] if row else None


def insert_device_utilisateur_recent(cur, id_device, id_utilisateur):
    cur.execute(
        """
        INSERT INTO t_device_utilisateur_recent (id_device, id_utilisateur, date_observation)
        VALUES (%s, %s, NOW())
        ON CONFLICT (id_device, id_utilisateur, date_observation) DO NOTHING
        """, (id_device, id_utilisateur)
    )


def get_historique_utilisateur_device(cur, id_device, limit=50):
    cur.execute(
        """
        SELECT h.id, h.id_utilisateur, u.email, h.date_observation
        FROM t_device_utilisateur_recent h
        JOIN t_utilisateur u ON u.id = h.id_utilisateur
        WHERE h.id_device = %s
        ORDER BY h.date_observation DESC, h.id DESC
        LIMIT %s
        """,
        (id_device, limit),
    )
    return cur.fetchall()

def _get_recent_users(cur, device_id):
    """
    Retourne la liste des emails des utilisateurs récents observés sur ce device.
    Une seule requête agrégée au lieu d'un SELECT par ligne d'historique.
    """
    cur.execute(
        """
        SELECT DISTINCT u.email
        FROM t_device_utilisateur_recent dur
        JOIN t_utilisateur u ON u.id = dur.id_utilisateur
        WHERE dur.id_device = %s
          AND u.email IS NOT NULL
        ORDER BY u.email
        """,
        (device_id,),
    )
    return [row[0] for row in cur.fetchall()]


def get_utilisateur_recent_by_device(cur, device_id):
    """
    Retourne l'objet utilisateur (id, email) le plus récemment observé sur ce device.
    Retourne None si aucun utilisateur trouvé.
    """
    dernier = get_dernier_utilisateur_device(cur, device_id)
    if not dernier or not dernier[2]:
        return None
    return get_utilisateur_by_id(cur, dernier[2])
