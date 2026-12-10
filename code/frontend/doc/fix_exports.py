import pathlib
import re

p = pathlib.Path("src/fonction/utils/util.jsx")
t = p.read_text(encoding="utf-8")

noms = [
    "tempTone",
    "humanizeKey",
    "formatField",
    "statutClasse",
    "parseUtilisateurs",
    "formatSecondes",
    "tonStatut",
    "libelleStatut",
    "humaniserEtape",
    "ago",
    "chipType",
    "StatutBadge",
    "formatDuree",
    "normaliserJournal",
    "extraireEtapes",
]

for nom in noms:
    motif = re.compile(r"^(const|function) " + nom + r"\b", re.M)
    if not motif.search(t):
        print("introuvable:", nom)
        continue
    t = motif.sub(lambda m: "export " + m.group(1) + " " + nom, t, count=1)
    print("export ajouté:", nom)

p.write_text(t, encoding="utf-8")
