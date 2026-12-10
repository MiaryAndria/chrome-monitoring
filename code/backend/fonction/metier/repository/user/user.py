def get_user_by_email(cur, email):
    cur.execute(
        """
        SELECT id, nom, email, mdp, id_role, role
        FROM v_user
        WHERE email = %s
        """,
        (email,),
    )
    return cur.fetchone()


def create_user(cur, nom, email, mdp):
    cur.execute(
        """
        INSERT INTO t_user (nom, email, mdp)
        VALUES (%s, %s, %s)
        RETURNING id, nom, email
        """,
        (nom, email, mdp),
    )
    return cur.fetchone()


def get_role(cur):
    cur.execute(
        """
        SELECT id, role FROM t_role ORDER BY id ASC
        """
    )
    return cur.fetchall()


def role_exists(cur, id_role):
    cur.execute("SELECT 1 FROM t_role WHERE id = %s", (id_role,))
    return cur.fetchone() is not None


def list_users(cur):
    cur.execute(
        """
        SELECT id, nom, email, id_role, role
        FROM v_user
        ORDER BY id ASC
        """
    )
    return cur.fetchall()


def get_id_role_actif(cur, id_user):
    """Renvoie l'id du rôle actif (le plus récent) d'un utilisateur, ou None."""
    cur.execute(
        """
        SELECT id_role FROM t_user_role
        WHERE id_user = %s
        ORDER BY date DESC, id DESC
        LIMIT 1
        """,
        (id_user,),
    )
    row = cur.fetchone()
    return row[0] if row else None


def assigner_role(cur, id_user, id_role):
    cur.execute(
        """
        INSERT INTO t_user_role (id_user, id_role)
        VALUES (%s, %s)
        """,
        (id_user, id_role),
    )


def get_user_by_id(cur, id_user):
    cur.execute(
        """
        SELECT id, nom, email, id_role, role
        FROM v_user
        WHERE id = %s
        """,
        (id_user,),
    )
    return cur.fetchone()


def get_nom_role_by_user_id(cur, id_user):
    cur.execute(
        """
        SELECT nom, id_role
        FROM v_user
        WHERE id = %s
        """,
        (id_user,),
    )
    row = cur.fetchone()
    if row is None:
        return None
    return {"nom": row[0], "id_role": row[1]}


def get_user_auth_by_id(cur, id_user):
    cur.execute(
        """
        SELECT id, nom, email, mdp, id_role
        FROM v_user
        WHERE id = %s
        """,
        (id_user,),
    )
    return cur.fetchone()


def update_user(cur, id_user, nom,email,mdp_hache):
    cur.execute(
        """
        UPDATE t_user
        SET nom=%s , email=%s , mdp = %s
        WHERE id = %s
        RETURNING id
        """,
        (nom,email,mdp_hache, id_user),
    )
    row = cur.fetchone()
    return row[0] if row else None


def get_user_archived(cur, id_user, id_statut_supprime):
    cur.execute(
        """
        SELECT id, nom, email, id_role, role
        FROM v_user
        WHERE id = %s
          AND (
              SELECT us.id_statut
              FROM t_user_statut us
              WHERE us.id_user = v_user.id
              ORDER BY us.date DESC, us.id DESC
              LIMIT 1
          ) = %s
        """,
        (id_user, id_statut_supprime),
    )
    return cur.fetchone()


def find_users_paginated(cur, id_statut_supprime, page=1, page_size=10):
    offset = (page - 1) * page_size
    cur.execute(
        """
        SELECT COUNT(*)
        FROM t_user u
        WHERE COALESCE(
            (
                SELECT us.id_statut
                FROM t_user_statut us
                WHERE us.id_user = u.id
                ORDER BY us.date DESC, us.id DESC
                LIMIT 1
            ), -1
        ) <> %s
        """,
        (id_statut_supprime,),
    )
    total = cur.fetchone()[0]

    cur.execute(
        """
        SELECT u.id, u.nom, u.email, u.id_role, u.role,
               (
                   SELECT us.date
                   FROM t_user_statut us
                   WHERE us.id_user = u.id
                   ORDER BY us.date DESC, us.id DESC
                   LIMIT 1
               ) AS date
        FROM v_user u
        WHERE COALESCE(
            (
                SELECT us.id_statut
                FROM t_user_statut us
                WHERE us.id_user = u.id
                ORDER BY us.date DESC, us.id DESC
                LIMIT 1
            ), -1
        ) <> %s
        ORDER BY u.id ASC
        LIMIT %s OFFSET %s
        """,
        (id_statut_supprime, page_size, offset),
    )
    return cur.fetchall(), total


def find_users_archived_paginated(cur, id_statut_supprime, page=1, page_size=10):
    offset = (page - 1) * page_size
    cur.execute(
        """
        SELECT COUNT(*)
        FROM t_user u
        WHERE (
            SELECT us.id_statut
            FROM t_user_statut us
            WHERE us.id_user = u.id
            ORDER BY us.date DESC, us.id DESC
            LIMIT 1
        ) = %s
        """,
        (id_statut_supprime,),
    )
    total = cur.fetchone()[0]

    cur.execute(
        """
        SELECT u.id, u.nom, u.email, u.id_role, u.role,
               (
                   SELECT us.date
                   FROM t_user_statut us
                   WHERE us.id_user = u.id
                   ORDER BY us.date DESC, us.id DESC
                   LIMIT 1
               ) AS date
        FROM v_user u
        WHERE (
            SELECT us.id_statut
            FROM t_user_statut us
            WHERE us.id_user = u.id
            ORDER BY us.date DESC, us.id DESC
            LIMIT 1
        ) = %s
        ORDER BY u.id ASC
        LIMIT %s OFFSET %s
        """,
        (id_statut_supprime, page_size, offset),
    )
    return cur.fetchall(), total


def insert_user_statut(cur, id_user, id_statut):
    cur.execute(
        """
        INSERT INTO t_user_statut (id_user, id_statut)
        VALUES (%s, %s)
        """,
        (id_user, id_statut),
    )
    return True


def get_liste_utilisateur_recent(cur):
    cur.execute(
        """
        SELECT DISTINCT u.id, u.email
        FROM t_device_utilisateur_recent dur
        JOIN t_utilisateur u ON u.id = dur.id_utilisateur
        ORDER BY u.email ASC
        """
    )
    return cur.fetchall()

def delete_user(cur,id):
    cur.execute(
    """
    DELETE FROM t_user where id =%s
    """,(id,)
    )
    
def delete_user_role(cur,id):
    cur.execute(
    """
    DELETE FROM t_user_role where id_user =%s
    """,(id,)
    )
    
def delete_user_statut(cur,id):
    cur.execute(
    """
    DELETE FROM t_user_statut where id_user =%s
    """,(id,)
    )