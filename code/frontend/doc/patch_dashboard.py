import pathlib
import re


def patch_label(path, selector):
    p = pathlib.Path(path)
    t = p.read_text(encoding="utf-8")
    pat = re.compile(r"(" + re.escape(selector) + r"\s*\{[^}]*?color:\s*)var\(--sfi-placeholder\)")
    t2, n = pat.subn(r"\1var(--sfi-on-dark)", t)
    p.write_text(t2, encoding="utf-8")
    print(path, selector, "corrigé:", n)


patch_label("src/css/dashboard.css", ".dash-band-label")
patch_label("src/css/events.css", ".ev-band-label")

p = pathlib.Path("src/css/dashboard.css")
t = p.read_text(encoding="utf-8")

t = t.replace(
    ".dash-model-bar {\n  height: 5px;\n  border-radius: 3px;\n  background: var(--sfi-line);",
    ".dash-model-bar {\n  height: 5px;\n  border-radius: 3px;\n  background: var(--sfi-track);",
)
t = t.replace(
    ".dash-model-bar > span.is-muted {\n  background: var(--sfi-border);\n}",
    ".dash-model-bar > span.is-muted {\n  background: rgba(39, 137, 160, 0.55);\n}",
)
p.write_text(t, encoding="utf-8")
print("barres modèles adaptées")
