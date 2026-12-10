from backend.fonction.conn.transaction import lecture, transaction
from backend.fonction.metier.repository.user import (
    get_user_by_email,
    create_user,
    get_role as get_roles_repo,
    list_users,
    role_exists,
    assigner_role,
    get_user_by_id,
    get_user_archived,
    find_users_paginated,
    find_users_archived_paginated,
    insert_user_statut,
    get_liste_utilisateur_recent,
    get_user_auth_by_id,
    update_user,
    delete_user,
    delete_user_role,
    delete_user_statut,
)
from backend.fonction.metier.repository.statut import (
    ID_STATUT_CREER,
    ID_STATUT_SUPPRIMER,
    ID_STATUT_RESTAURER,
    ID_STATUT_MODIFIER,
)
from backend.utils.password_hashage import verifier_password, hasher_password
from backend.utils.pagination import build_page
from backend.core.cache import cache_get, cache_set,cache_invalidate_prefix
from backend.exceptions import ValidationError, NotFoundError, ConflictError, ForbiddenError, UnauthorizedError
import re

UTILISATEURS_RECENTS_CACHE_KEY = "users:recent:all"
UTILISATEURS_RECENTS_CACHE_TTL = 60

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
ID_ROLE_LECTURE = 2

def login_user(email, mdp):
    email = (email or "").strip()
    mdp = mdp or ""

    if not email and not mdp:
        raise ValidationError("L'email est manquant. Le mot de passe est manquant.")
    if not email:
        raise ValidationError("L'email est manquant.")
    if not mdp:
        raise ValidationError("Le mot de passe est manquant.")

    with lecture() as cur:
        if cur is None:
            raise ValidationError("Erreur de connexion à la base de données")
        user = get_user_by_email(cur, email)

        if user is None:
            raise NotFoundError("Email introuvable.")

        mot_de_passe_hache = user[3]
        if not verifier_password(mdp, mot_de_passe_hache):
            raise UnauthorizedError("Mot de passe incorrect.")

        archive = get_user_archived(cur, user[0], ID_STATUT_SUPPRIMER)

        if archive is not None:
            raise ForbiddenError("Ce compte a été supprimé.")

        return user

def signin_user(nom, email, mdp, confirm_mdp=""):
    nom = (nom or "").strip()
    email = (email or "").strip()
    mdp = mdp or ""
    confirm_mdp = confirm_mdp or ""

    champs_manquants = []
    if not nom:
        champs_manquants.append("nom")
    if not email:
        champs_manquants.append("email")
    if not mdp:
        champs_manquants.append("mot de passe")

    if champs_manquants:
        if len(champs_manquants) == 1:
            raise ValidationError(f"Le champ {champs_manquants[0]} est manquant.")
        raise ValidationError("Les champs suivants sont manquants : " + ", ".join(champs_manquants) + ".")

    if not EMAIL_RE.match(email):
        raise ValidationError("L'email est invalide.")
    if len(mdp) < 6:
        raise ValidationError("Le mot de passe est invalide : il doit contenir au moins 6 caractères.")
    if mdp != confirm_mdp:
        raise ValidationError("La confirmation du mot de passe ne correspond pas.")

    with transaction() as cur:
        if cur is None:
            raise ValidationError("Erreur de connexion à la base de données")
        if get_user_by_email(cur, email) is not None:
            raise ConflictError("Cet email est déjà utilisé.")

        mdp_hache = hasher_password(mdp)
        user = create_user(cur, nom, email, mdp_hache)
        if user is not None:
            assigner_role(cur, user[0], ID_ROLE_LECTURE)
            insert_user_statut(cur, user[0], ID_STATUT_CREER)
            return (user[0], user[1], user[2], ID_ROLE_LECTURE)
        return user

def get_users():
    with lecture() as cur:
        if cur is None:
            return []
        rows = list_users(cur)
        result = []
        for r in rows:
            result.append({
                "id": r[0],
                "nom": r[1],
                "email": r[2],
                "id_role": r[3],
                "role": r[4],
            })
        return result

def get_utilisateur_recent ():
    valeur = cache_get(UTILISATEURS_RECENTS_CACHE_KEY)
    if valeur is not None:
        return valeur

    with lecture() as cur:
        if cur is None:
            return []
        rows = get_liste_utilisateur_recent(cur)
        items = []
        for r in rows:
            items.append({"id": r[0], "email": r[1]})
        return cache_set(
            UTILISATEURS_RECENTS_CACHE_KEY,
            items,
            UTILISATEURS_RECENTS_CACHE_TTL,
        )

def get_role():
    with lecture() as cur:
        if cur is None:
            return []
        rows = get_roles_repo(cur)
        result = []
        for r in rows:
            result.append({"id": r[0], "role": r[1]})
        return result


def update_role(id_user, id_role):
    with transaction() as cur:
        if cur is None:
            raise ValidationError("Erreur de connexion à la base de données")
        if not role_exists(cur, id_role):
            raise NotFoundError("Le rôle référencé n'existe pas")

        if get_user_by_id(cur, id_user) is None:
            raise NotFoundError("Utilisateur introuvable")

        assigner_role(cur, id_user, id_role)
        insert_user_statut(cur, id_user, ID_STATUT_MODIFIER)
        return {"id": id_user, "id_role": id_role}


def getUsersPage(page=1, page_size=10):
    with lecture() as cur:
        if cur is None:
            return build_page([], 0, page, page_size)
        rows, total = find_users_paginated(cur, ID_STATUT_SUPPRIMER, page, page_size)
        items = []
        for r in rows:
            items.append({
                "id": r[0],
                "nom": r[1],
                "email": r[2],
                "id_role": r[3],
                "role": r[4],
                "date": r[5],
            })
        return build_page(items, total, page, page_size)

def getUsersArchivePage(page=1, page_size=10):
    with lecture() as cur:
        if cur is None:
            return build_page([], 0, page, page_size)
        rows, total = find_users_archived_paginated(cur, ID_STATUT_SUPPRIMER, page, page_size)
        items = []
        for r in rows:
            items.append({
                "id": r[0],
                "nom": r[1],
                "email": r[2],
                "id_role": r[3],
                "role": r[4],
                "date": r[5],
            })
        return build_page(items, total, page, page_size)

def archiver_user(id_user):
    with transaction() as cur:
        if cur is None:
            raise ValidationError("Erreur de connexion à la base de données")
        if get_user_by_id(cur, id_user) is None:
            raise NotFoundError("Utilisateur introuvable")

        insert_user_statut(cur, id_user, ID_STATUT_SUPPRIMER)
        return True

def update_user_data(id_user, nom, email, new_pwd, confirm_mdp="", pwConfirmationUpdate=""):
    nom = (nom or "").strip()
    email = (email or "").strip()
    new_pwd = new_pwd or ""
    confirm_mdp = confirm_mdp or ""
    pwConfirmationUpdate = (pwConfirmationUpdate or "").strip()

    champs_manquants = []
    if not pwConfirmationUpdate:
        champs_manquants.append("mot de passe de confirmation")

    if champs_manquants:
        if len(champs_manquants) == 1:
            raise ValidationError(f"Le champ {champs_manquants[0]} est manquant.")
        raise ValidationError("Les champs suivants sont manquants : " + ", ".join(champs_manquants) + ".")

    if email and not EMAIL_RE.match(email):
        raise ValidationError("L'email est invalide.")

    if new_pwd:
        if len(new_pwd) < 6:
            raise ValidationError("Le nouveau mot de passe doit contenir au moins 6 caractères.")
        if new_pwd != confirm_mdp:
            raise ValidationError("La confirmation du nouveau mot de passe ne correspond pas.")
        if new_pwd == pwConfirmationUpdate :
            raise ValidationError("C'est déja votre mot de passe actuel.")

    with transaction() as cur:
        if cur is None:
            raise ValidationError("Erreur de connexion à la base de données")

        user = get_user_auth_by_id(cur, id_user)
        if user is None:
            raise NotFoundError("Utilisateur introuvable")

        if not verifier_password(pwConfirmationUpdate, user[3]):
            raise ValidationError("Le mot de passe de confirmation ne correspond pas à l'ancien mot de passe.")

        data_name = nom or user[1]
        data_mail = email or user[2]

        if data_mail != user[2]:
            existant = get_user_by_email(cur, data_mail)
            if existant is not None and existant[0] != id_user:
                raise ConflictError("Cet email est déjà utilisé.")

        data_pwd = hasher_password(new_pwd) if new_pwd else user[3]

        update_user(cur, id_user, data_name, data_mail, data_pwd)
        insert_user_statut(cur, id_user, ID_STATUT_MODIFIER)

    return True


def restaurer_user(id_user):
    with transaction() as cur:
        if cur is None:
            raise ValidationError("Erreur de connexion à la base de données")
        if get_user_archived(cur, id_user, ID_STATUT_SUPPRIMER) is None:
            raise NotFoundError("Utilisateur introuvable")

        insert_user_statut(cur, id_user, ID_STATUT_RESTAURER)
        return True
    
def hard_delete_user_service(id):
    with transaction() as cur:
        if cur is None:
            return False
        delete_user_statut(cur,id)
        delete_user_role(cur,id)
        supprime = delete_user(cur, id)
    cache_invalidate_prefix("user:")
    return supprime

