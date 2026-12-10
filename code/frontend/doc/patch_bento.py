import pathlib
import re

ROOT = pathlib.Path("src/css")

# 1) Texte du héros de comparaison : navy -> E4F4F7
p = ROOT / "comparaison.css"
t = p.read_text(encoding="utf-8")
t = t.replace(
    ".cmp-hero-copy p {\n  margin: 8px 0 0;\n  max-width: 720px;\n  color: var(--sfi-border);",
    ".cmp-hero-copy p {\n  margin: 8px 0 0;\n  max-width: 720px;\n  color: var(--sfi-on-dark);",
)
p.write_text(t, encoding="utf-8")
print("hero p : corrigé")

# 2) Suppression des contours de bento / cartes (le contour reste aux séparateurs)
targets = [
    ("alertes.css", ".al-bento"),
    ("comparaison.css", ".cmps-config"),
    ("comparaison.css", ".cmps-bottom"),
    ("dashboard.css", ".dash-surface"),
    ("device.css", ".device-detail .dv-bento"),
    ("device.css", ".device-detail .dv-panel"),
    ("device.css", ".device-detail .dv-stat"),
    ("device.css", ".device-detail .dv-sensor"),
    ("device.css", ".device-detail .dv-net-card"),
    ("device.css", ".device-detail .dv-periph-card"),
    ("synchronisation.css", ".syd-bento"),
]

for filename, selector in targets:
    path = ROOT / filename
    text = path.read_text(encoding="utf-8")
    pattern = re.compile(
        r"(" + re.escape(selector) + r"\s*\{[^}]*?)\s*border:\s*1px solid var\(--sfi-border\);\s*([^}]*\})"
    )
    new, n = pattern.subn(r"\1 \2", text, count=1)
    path.write_text(new, encoding="utf-8")
    print(f"{filename} :: {selector} -> {n}")
