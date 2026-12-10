# -*- coding: utf-8 -*-
"""Construit le tableau comparatif Laravel 12 / Python 3.10 (document Word)."""

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

OUT = "Tableau_comparatif_Laravel_12_Python_3.10.docx"

BLEU_FONCE = "1F3864"
BLEU_CLAIR = "D9E2F3"
GRIS_CLAIR = "F2F2F2"

# --------------------------------------------------------------------------
# Contenu
# --------------------------------------------------------------------------
ENTETES = ["Critère", "Laravel 12", "Python 3.10"]

LIGNES = [
    (
        "Licence",
        [
            "Licence MIT : licence permissive (utilisation commerciale, modification, "
            "redistribution libres, conservation de la mention de copyright).",
            "Aucune obligation de publier le code source de l'application ; compatible "
            "avec les projets sous licence copyleft.",
            "Le framework et ses paquets first-party sont couverts par la même licence MIT.",
        ],
        [
            "Python Software Foundation License v2 (PSF-2.0) : licence permissive et "
            "compatible GPL.",
            "Couvre l'interpréteur et la bibliothèque standard ; la documentation est en "
            "double licence PSF-2.0 / Zero-Clause BSD.",
            "Aucune obligation de divulgation du code ; les bibliothèques tierces ont "
            "chacune leur propre licence (BSD, Apache 2.0, MIT, GPL…).",
        ],
    ),
    (
        "Nature",
        [
            "Framework web « full-stack » fondé sur le modèle MVC, écrit en PHP "
            "(PHP 8.2 à 8.5 requis pour la version 12).",
            "Version 12.0.0 publiée le 24 février 2025 : version de maintenance surtout "
            "consacrée à la mise à jour des dépendances et à de nouveaux kits de démarrage "
            "(React, Vue, Svelte, Livewire).",
            "Cycle de versions majeures annuelles ; correctifs de bugs jusqu'au "
            "13 août 2026, correctifs de sécurité jusqu'au 24 février 2027.",
            "S'appuie sur des composants Symfony et sur Composer pour les dépendances.",
        ],
        [
            "Langage de programmation interprété, multi-paradigme (procédural, orienté "
            "objet, fonctionnel), à typage dynamique et à gestion automatique de la mémoire.",
            "Version 3.10.0 publiée le 4 octobre 2021 : filtrage par motif structurel "
            "(match/case, PEP 634), union de types X | Y (PEP 604), numéros de ligne précis "
            "dans les traces d'erreurs (PEP 626).",
            "Fin de vie atteinte le 1er octobre 2026 : plus aucun correctif, y compris de "
            "sécurité, n'est publié (dernière version : 3.10.22).",
            "Langage seul : aucun cadre applicatif web n'est fourni nativement, celui-ci "
            "provient de bibliothèques tierces.",
        ],
    ),
    (
        "Performances",
        [
            "PHP 8.2+ : compilation en bytecode, cache d'opcodes (OPcache) et compilateur "
            "JIT disponible depuis PHP 8.0.",
            "Surcoût applicatif lié au chargement du framework, aux requêtes Eloquent "
            "(risque de N+1) et au rendu Blade.",
            "Leviers d'optimisation : cache de configuration, de routes et de vues, cache "
            "Redis, files d'attente, et Laravel Octane (Swoole / FrankenPHP) qui garde "
            "l'application en mémoire et augmente nettement le débit face à PHP-FPM.",
            "Sur des calculs purs, PHP 8.x devance généralement Python 3.10 d'un facteur "
            "de l'ordre de 5 à 10 selon les benchmarks ; pour le web, le débit dépend "
            "surtout de la base de données, du cache et du serveur.",
        ],
        [
            "Interpréteur CPython : décodage puis exécution des instructions, sans "
            "compilation JIT dans la branche 3.10.",
            "Le GIL empêche l'exécution simultanée de plusieurs threads Python pour du "
            "calcul : le parallélisme passe par le multiprocessing ou des extensions C.",
            "Aucun gain de vitesse majeur par rapport à Python 3.9 ; les optimisations "
            "arrivent avec la 3.11, annoncée 10 à 60 % plus rapide que la 3.10 sur la "
            "suite pyperformance.",
            "Les performances réelles s'obtiennent par vectorisation (NumPy, pandas) ou "
            "par des bibliothèques compilées (Cython, Numba), non par le langage seul.",
        ],
    ),
    (
        "Composants et écosystème",
        [
            "Cadre tout-en-un : routage, contrôleurs, ORM Eloquent, templates Blade, "
            "migrations, validation, authentification (Sanctum, Passport), autorisation, "
            "files d'attente (Horizon), temps réel (Reverb), tests (Pest, PHPUnit), CLI "
            "Artisan.",
            "Écosystème first-party : Livewire, Inertia, Sail, Forge, Cloud, Nova, "
            "Filament, Telescope, Pulse.",
            "Composer et Packagist : environ 470 000 paquets en 2026, plus de 200 "
            "milliards d'installations cumulées ; front-end via npm et Vite.",
            "Forte cohérence : les briques sont conçues pour fonctionner ensemble, avec "
            "des conventions et une documentation uniques.",
        ],
        [
            "Bibliothèque standard très riche (« batteries included ») : fichiers, "
            "réseau, HTTP, JSON, SQLite, unittest, asyncio, etc.",
            "PyPI : de l'ordre de 900 000 à 1 000 000 de projets en 2026 ; installation "
            "par pip (ou Poetry, uv, conda) dans des environnements virtuels (venv).",
            "Cadres web : Django (tout-en-un, ORM intégré), Flask (minimaliste), FastAPI "
            "(asynchrone, typé) ; ORM : Django ORM, SQLAlchemy ; tests : pytest.",
            "Écosystème scientifique et data : NumPy, pandas, Matplotlib, scikit-learn, "
            "TensorFlow, PyTorch, Jupyter, Scrapy, Airflow.",
        ],
    ),
    (
        "Cas d'usage",
        [
            "Applications web monolithiques et SaaS : back-offices, ERP/CRM, "
            "e-commerce, plateformes de réservation, espaces clients.",
            "API REST/JSON et applications full-stack avec authentification, rôles, "
            "paiement, notifications et tâches asynchrones.",
            "Prototypage rapide de MVP : kits de démarrage et génération de code Artisan.",
            "Moins adapté au calcul scientifique, au traitement de données massives, à "
            "l'IA et aux applications temps réel à très faible latence.",
        ],
        [
            "Science des données, statistiques, apprentissage automatique et IA, domaine "
            "où le langage est dominant.",
            "Automatisation, scripts système, scraping, traitement de fichiers et de "
            "texte, outillage DevOps.",
            "API et services web (FastAPI, Django REST Framework, Flask), notamment pour "
            "exposer des modèles de machine learning.",
            "Prototypage et recherche ; pour un site complet avec back-office et "
            "authentification, il faut assembler plusieurs briques.",
        ],
    ),
    (
        "Documentation",
        [
            "Documentation officielle laravel.com/docs/12.x : organisée par domaine, avec "
            "exemples de code, guides de démarrage et notes de version ; versions "
            "antérieures archivées.",
            "Documentation d'API générée (api.laravel.com) et guide de mise à niveau "
            "détaillé.",
            "Compléments : Laracasts (cours vidéo, partie gratuite), blog officiel, "
            "communauté très active (forums, Discord, Stack Overflow).",
            "Clarté et progressivité régulièrement citées comme un point fort du framework.",
        ],
        [
            "Documentation officielle docs.python.org/3.10 : tutoriel, référence du "
            "langage, référence de la bibliothèque standard, HOWTO et FAQ, traduite en "
            "plusieurs langues dont le français.",
            "Les PEP documentent chaque évolution du langage : source primaire rare et "
            "très utile pour justifier un choix technique.",
            "Compléments : Real Python, Stack Overflow, ouvrages de référence et "
            "documentation de chaque bibliothèque (souvent sur Read the Docs).",
            "Volume et stabilité excellents, mais documentation éclatée entre le cœur du "
            "langage et les projets tiers, de qualité inégale.",
        ],
    ),
]

SOURCES = [
    "Laravel, « Release Notes – 12.x » (politique de support, versions PHP 8.2 à 8.5, "
    "dates de fin de support) : https://laravel.com/docs/12.x/releases",
    "Laravel, licence du framework (MIT) : "
    "https://github.com/laravel/framework/blob/12.x/LICENSE.md",
    "Python, PEP 619 « Python 3.10 Release Schedule » (dates de publication, fin de vie "
    "au 1er octobre 2026) : https://peps.python.org/pep-0619/",
    "Python, « History and License » (PSF License Version 2, compatibilité GPL) : "
    "https://docs.python.org/3/license.html",
    "Python, « What's New In Python 3.11 » (10 à 60 % plus rapide que la 3.10) : "
    "https://docs.python.org/3/whatsnew/3.11.html",
    "Python, « What's New In Python 3.10 » (match/case, PEP 604) : "
    "https://docs.python.org/3/whatsnew/3.10.html",
    "Packagist, « 15 years of Packagist: Over 200 billion package installs » "
    "(≈ 469 000 paquets) : https://blog.packagist.com/15-years-of-packagist-over-200-billion-package-installs/",
    "PyPI, statistiques du dépôt : https://pypi.org/stats/",
]


# --------------------------------------------------------------------------
# Utilitaires de mise en forme
# --------------------------------------------------------------------------
def shade(cell, couleur):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), couleur)
    tc_pr.append(shd)


def repeter_entete(row):
    tr_pr = row._tr.get_or_add_trPr()
    element = OxmlElement("w:tblHeader")
    element.set(qn("w:val"), "true")
    tr_pr.append(element)


def empecher_coupure(row):
    tr_pr = row._tr.get_or_add_trPr()
    element = OxmlElement("w:cantSplit")
    element.set(qn("w:val"), "true")
    tr_pr.append(element)


def marges_cellule(table, haut=70, bas=70, gauche=110, droite=110):
    tbl_pr = table._tbl.tblPr
    marqueur = OxmlElement("w:tblCellMar")
    for cote, valeur in (("top", haut), ("left", gauche), ("bottom", bas), ("right", droite)):
        noeud = OxmlElement(f"w:{cote}")
        noeud.set(qn("w:w"), str(valeur))
        noeud.set(qn("w:type"), "dxa")
        marqueur.append(noeud)
    tbl_pr.append(marqueur)


def puce(cellule, texte, taille=9, gras=False, premiere=False):
    paragraphe = cellule.paragraphs[0] if premiere else cellule.add_paragraph()
    fmt = paragraphe.paragraph_format
    fmt.space_before = Pt(0)
    fmt.space_after = Pt(2.5)
    fmt.line_spacing = 1.0
    fmt.left_indent = Cm(0.34)
    fmt.first_line_indent = Cm(-0.34)
    fmt.tab_stops.add_tab_stop(Cm(0.34))
    run = paragraphe.add_run("\u2022\t" + texte)
    run.font.size = Pt(taille)
    run.font.name = "Calibri"
    run.bold = gras
    return paragraphe


# --------------------------------------------------------------------------
# Document
# --------------------------------------------------------------------------
doc = Document()

section = doc.sections[0]
section.orientation = WD_ORIENT.LANDSCAPE
section.page_width = Cm(29.7)
section.page_height = Cm(21.0)
section.left_margin = Cm(1.8)
section.right_margin = Cm(1.8)
section.top_margin = Cm(1.6)
section.bottom_margin = Cm(1.6)

normal = doc.styles["Normal"]
normal.font.name = "Calibri"
normal.font.size = Pt(10)

# Titre
titre = doc.add_paragraph()
titre.paragraph_format.space_after = Pt(2)
run = titre.add_run("Tableau comparatif : Laravel 12 et Python 3.10")
run.bold = True
run.font.size = Pt(17)
run.font.name = "Calibri"
run.font.color.rgb = RGBColor(0x1F, 0x38, 0x64)

sous_titre = doc.add_paragraph()
sous_titre.paragraph_format.space_after = Pt(10)
run = sous_titre.add_run(
    "Comparaison établie d'après les sources officielles des deux projets — décembre 2026."
)
run.italic = True
run.font.size = Pt(10)
run.font.color.rgb = RGBColor(0x59, 0x59, 0x59)

legende = doc.add_paragraph()
legende.paragraph_format.space_after = Pt(4)
run = legende.add_run("Tableau 1 — Comparaison Laravel 12 / Python 3.10")
run.bold = True
run.font.size = Pt(10)

table = doc.add_table(rows=1, cols=3)
table.style = "Table Grid"
table.alignment = WD_TABLE_ALIGNMENT.CENTER
table.autofit = False
marges_cellule(table)

largeurs = [Cm(3.5), Cm(11.6), Cm(11.6)]
for colonne, largeur in zip(table.columns, largeurs):
    colonne.width = largeur

# En-tête
entete = table.rows[0]
repeter_entete(entete)
for cellule, libelle, largeur in zip(entete.cells, ENTETES, largeurs):
    cellule.width = largeur
    shade(cellule, BLEU_FONCE)
    cellule.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    paragraphe = cellule.paragraphs[0]
    paragraphe.alignment = WD_ALIGN_PARAGRAPH.LEFT
    paragraphe.paragraph_format.space_after = Pt(0)
    run = paragraphe.add_run(libelle)
    run.bold = True
    run.font.size = Pt(10.5)
    run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

# Lignes de contenu
for index, (critere, contenu_laravel, contenu_python) in enumerate(LIGNES):
    ligne = table.add_row()
    empecher_coupure(ligne)
    cellules = ligne.cells
    for cellule, largeur in zip(cellules, largeurs):
        cellule.width = largeur
        cellule.vertical_alignment = WD_ALIGN_VERTICAL.TOP

    # Colonne critère
    shade(cellules[0], BLEU_CLAIR)
    paragraphe = cellules[0].paragraphs[0]
    paragraphe.paragraph_format.space_after = Pt(0)
    run = paragraphe.add_run(critere)
    run.bold = True
    run.font.size = Pt(10)
    run.font.color.rgb = RGBColor(0x1F, 0x38, 0x64)

    fond = GRIS_CLAIR if index % 2 == 1 else None
    for cellule, contenus in ((cellules[1], contenu_laravel), (cellules[2], contenu_python)):
        if fond:
            shade(cellule, fond)
        for position, texte in enumerate(contenus):
            puce(cellule, texte, premiere=(position == 0))

# Synthèse (page dédiée)
doc.add_page_break()
titre_synthese = doc.add_paragraph()
titre_synthese.paragraph_format.space_before = Pt(6)
titre_synthese.paragraph_format.space_after = Pt(4)
run = titre_synthese.add_run("Synthèse comparative")
run.bold = True
run.font.size = Pt(12)
run.font.color.rgb = RGBColor(0x1F, 0x38, 0x64)

PARAGRAPHES = [
    "Les deux objets comparés ne sont pas de même nature : Laravel 12 est un cadre "
    "applicatif, Python 3.10 un langage de programmation. La comparaison ne porte donc pas "
    "sur deux langages, mais sur deux modèles de développement : un cadre intégré "
    "(PHP/Laravel) et un langage généraliste associé à des bibliothèques (Python avec "
    "Django, Flask ou FastAPI).",
    "En termes de performances, PHP 8.2 et suivants conservent un avantage sur le calcul "
    "pur et sur le rendu web classique, tandis que Python compense par la richesse de ses "
    "bibliothèques scientifiques et par la possibilité de déporter les traitements "
    "coûteux vers des extensions compilées ; pour une application web, le goulot "
    "d'étranglement se situe le plus souvent dans la base de données et les entrées-sorties, "
    "et non dans le langage.",
    "En termes d'écosystème, Laravel propose un ensemble cohérent et documenté de briques "
    "interopérables, adapté à la livraison rapide d'applications web complètes ; Python "
    "offre un catalogue beaucoup plus vaste et plus diversifié, au prix d'un assemblage "
    "manuel des composants pour un projet web.",
    "Un point de vigilance doit être signalé dans le mémoire : Python 3.10 a atteint sa "
    "fin de vie le 1er octobre 2026 et ne reçoit plus de correctifs de sécurité, tandis que "
    "Laravel 12 n'est plus maintenu que pour les correctifs de sécurité jusqu'au "
    "24 février 2027. Ces deux versions ne devraient donc plus servir de base à un "
    "développement neuf : Python 3.12 ou 3.13 et Laravel 13 constituent les choix "
    "recommandés à la date de rédaction.",
]

for texte in PARAGRAPHES:
    paragraphe = doc.add_paragraph()
    paragraphe.paragraph_format.space_after = Pt(6)
    paragraphe.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    run = paragraphe.add_run(texte)
    run.font.size = Pt(10)

# Sources
titre_sources = doc.add_paragraph()
titre_sources.paragraph_format.space_before = Pt(8)
titre_sources.paragraph_format.space_after = Pt(4)
run = titre_sources.add_run("Sources consultées (9 décembre 2026)")
run.bold = True
run.font.size = Pt(12)
run.font.color.rgb = RGBColor(0x1F, 0x38, 0x64)

for indice, source in enumerate(SOURCES, start=1):
    paragraphe = doc.add_paragraph()
    paragraphe.paragraph_format.space_after = Pt(2)
    paragraphe.paragraph_format.left_indent = Cm(0.6)
    paragraphe.paragraph_format.first_line_indent = Cm(-0.6)
    paragraphe.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = paragraphe.add_run(f"[{indice}] {source}")
    run.font.size = Pt(8.5)

doc.save(OUT)
print("OK:", OUT)
