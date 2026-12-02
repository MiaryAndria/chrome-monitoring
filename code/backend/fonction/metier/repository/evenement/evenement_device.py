from backend.fonction.metier.repository.statut import ID_STATUT_RESOLUE

def get_evenement_by_id(cur,id):
    cur.execute(
        """
        SELECT * FROM t_evenement_device WHERE id = %s
        """,(id,)
    )
    result = cur.fetchone()
    return result


def get_last_event_date(cur, id_device):
    cur.execute(
        """
        SELECT MAX(date_evenement)
        FROM t_evenement_device
        WHERE id_device = %s
        """,
        (id_device,)
    )
    row = cur.fetchone()
    return row[0] if row else None


def count_evenements_device_period(cur, id_device, jours):
    """Nombre d'evenements d'un device sur les `jours` derniers jours."""
    cur.execute(
        """
        SELECT COUNT(*)
        FROM t_evenement_device
        WHERE id_device = %s
          AND date_evenement >= NOW() - make_interval(days => %s)
        """,
        (id_device, jours),
    )
    row = cur.fetchone()
    return row[0] if row else 0


def create_evenement_device(cur,id_device,id_type_evenement,date_evenement,details):
    cur.execute(
        """
        INSERT INTO t_evenement_device (id_device, id_type_evenement, date_evenement, details)
        VALUES (%s, %s, %s, %s)
        ON CONFLICT (id_device, id_type_evenement, date_evenement)
        DO UPDATE SET
            details = EXCLUDED.details
        RETURNING id;
        """, (id_device,id_type_evenement,date_evenement,details)
    )
    row = cur.fetchone()
    return row[0] if row else None

def get_liste_evenement_avec_details(cur):
    cur.execute(
        """
        SELECT id, date_evenement, details, type_evenement,
               device_id, serial_number, modele, filiale
        FROM v_evenements_avec_appareil
        ORDER BY date_evenement DESC, id DESC
        """
    )
    return cur.fetchall()


def _rows_to_dicts(cur):
    colonnes = [desc[0] for desc in cur.description]
    return [dict(zip(colonnes, row)) for row in cur.fetchall()]


def _build_evenement_filter_clause(type_evenement=None, id_filiale=None,
                                   filiale=None, recherche=None,
                                   datetime_from=None, datetime_to=None,id_device=None,
                                   utilisateur_recent=None):
    clauses = []
    params = []

    if type_evenement:
        clauses.append("type_evenement = %s")
        params.append(type_evenement)
    if id_filiale is not None:
        clauses.append("id_filiale = %s")
        params.append(id_filiale)
    if filiale:
        clauses.append("filiale = %s")
        params.append(filiale)
    if recherche:
        clauses.append("serial_number ILIKE %s")
        params.append(f"%{recherche}%")
    if datetime_from is not None:
        clauses.append("date_evenement >= %s")
        params.append(datetime_from)
    if datetime_to is not None:
        clauses.append("date_evenement <= %s")
        params.append(datetime_to)
    if id_device is not None:
        clauses.append("id_device = %s"); params.append(id_device)
    if utilisateur_recent:
        # Recherche partielle (email) sur les utilisateurs récents du device
        clauses.append(
            """
            EXISTS (
                SELECT 1
                FROM t_device_utilisateur_recent dur
                JOIN t_utilisateur ur ON ur.id = dur.id_utilisateur
                WHERE dur.id_device = v_evenements_avec_appareil.id_device
                  AND ur.email ILIKE %s
            )
            """
        )
        params.append(f"%{utilisateur_recent}%")

    return clauses, params


def find_evenements_paginated(cur, page=1, page_size=10, type_evenement=None,
                              id_filiale=None, filiale=None, recherche=None,
                              datetime_from=None, datetime_to=None,id_device=None,
                              utilisateur_recent=None):
    clauses, params = _build_evenement_filter_clause(
        type_evenement, id_filiale, filiale, recherche, datetime_from, datetime_to,id_device,
        utilisateur_recent
    )
    clauses.append("(id_statut IS NULL OR id_statut != %s)")
    params.append(ID_STATUT_RESOLUE)
    where = "WHERE " + " AND ".join(clauses) if clauses else ""
    offset = (page - 1) * page_size

    cur.execute(
        f"SELECT COUNT(*) FROM v_evenements_avec_appareil {where}",
        tuple(params),
    )
    total = cur.fetchone()[0]

    cur.execute(
        f"""
        SELECT
            id, date_evenement, details, type_evenement, id_device,
            device_id, serial_number, modele, id_filiale, filiale
        FROM v_evenements_avec_appareil
        {where}
        ORDER BY date_evenement DESC, id DESC
        LIMIT %s OFFSET %s
        """,
        tuple(params + [page_size, offset])
    )
    return _rows_to_dicts(cur), total

def get_bornes_evenements(cur):
    cur.execute(
        """
        SELECT MIN(date_evenement), MAX(date_evenement), COUNT(*)
        FROM t_evenement_device
        """
    )
    return cur.fetchone()


def count_evenements_periode(cur, date_debut, date_fin):
    cur.execute(
        """
        SELECT COUNT(*)
        FROM t_evenement_device
        WHERE date_evenement >= %s
          AND date_evenement <= %s
        """,
        (date_debut, date_fin),
    )
    row = cur.fetchone()
    return row[0] if row else 0


def get_evenements_periode(cur, date_debut, date_fin, limit=20):
    cur.execute(
        """
        SELECT id, date_evenement, details, type_evenement, id_device,
               device_id, serial_number, modele, id_filiale, filiale, id_statut
        FROM v_evenements_avec_appareil
        WHERE date_evenement >= %s
          AND date_evenement <= %s
        ORDER BY date_evenement DESC, id DESC
        LIMIT %s
        """,
        (date_debut, date_fin, limit),
    )
    return _rows_to_dicts(cur)


def delete_evenements_statut(cur, date_limite):
    cur.execute(
        """
        DELETE FROM t_evenement_statut
        WHERE id_evenement IN (
            SELECT id FROM t_evenement_device WHERE date_evenement < %s
        )
        """,
        (date_limite,),
    )
    
def delete_evenement_device(cur,date_limite):
    cur.execute(
        "DELETE FROM t_evenement_device WHERE date_evenement < %s",
        (date_limite,),
    )

def find_evenements_resolues_paginated(cur, page=1, page_size=10, type_evenement=None,
                                       id_filiale=None, filiale=None, recherche=None,
                                       datetime_from=None, datetime_to=None, id_device=None,
                                       utilisateur_recent=None):
    clauses, params = _build_evenement_filter_clause(
        type_evenement, id_filiale, filiale, recherche, datetime_from, datetime_to, id_device,
        utilisateur_recent
    )
    clauses.append("id_statut = %s")
    params.append(ID_STATUT_RESOLUE)
    where = "WHERE " + " AND ".join(clauses) if clauses else ""
    offset = (page - 1) * page_size

    cur.execute(
        f"SELECT COUNT(*) FROM v_evenements_avec_appareil {where}",
        tuple(params),
    )
    total = cur.fetchone()[0]

    cur.execute(
        f"""
        SELECT
            id, date_evenement, details, type_evenement, id_device,
            device_id, serial_number, modele, id_filiale, filiale
        FROM v_evenements_avec_appareil
        {where}
        ORDER BY date_evenement DESC, id DESC
        LIMIT %s OFFSET %s
        """,
        tuple(params + [page_size, offset])
    )
    return _rows_to_dicts(cur), total

def get_evenement_detail_by_id(cur, event_id):
    cur.execute(
        """
        SELECT id, date_evenement, details, type_evenement, id_device,
               device_id, serial_number, modele, id_filiale, filiale, id_statut
        FROM v_evenements_avec_appareil
        WHERE id = %s
        LIMIT 1
        """,
        (event_id,),
    )
    row = cur.fetchone()
    if row is None:
        return None

    colonnes = [
        "id", "date_evenement", "details", "type_evenement",
        "id_device", "device_id", "serial_number", "modele", "id_filiale",
        "filiale", "id_statut",
    ]
    return dict(zip(colonnes, row))
