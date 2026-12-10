import pathlib
import re

ROOT = pathlib.Path("src/css")


def patch(path, selector, edits, append_extra=""):
    p = ROOT / path
    t = p.read_text(encoding="utf-8")
    pattern = re.compile(r"(" + re.escape(selector) + r"\s*\{)([^}]*)(\})")
    m = pattern.search(t)
    if not m:
        print("!! bloc introuvable :", path, selector)
        return
    body = m.group(2)
    for old, new in edits:
        body = body.replace(old, new)
    t = t[: m.start()] + m.group(1) + body + m.group(3) + append_extra + t[m.end():]
    p.write_text(t, encoding="utf-8")
    print("ok", path, selector)


# ---------- .ev table (events / devices / users / filiales...) ----------
patch(
    "events.css",
    ".ev table",
    [("border-collapse: collapse;", "border-collapse: separate;\n  border-spacing: 0;")],
)
patch(
    "events.css",
    ".ev table thead th",
    [
        ("border-bottom: 1px solid var(--sfi-line) !important;", ""),
        ("background: transparent !important;", "background: var(--sfi-surface-2) !important;"),
    ],
    append_extra="""

.ev table thead th:first-child {
  border-radius: 10px 0 0 10px;
}

.ev table thead th:last-child {
  border-radius: 0 10px 10px 0;
}""",
)
patch(
    "events.css",
    ".ev table tbody td",
    [("border-bottom: 1px solid var(--sfi-surface-2) !important;", "")],
)

# ---------- .ad-table (listes d'administration) ----------
patch(
    "admin.css",
    ".ad-table",
    [("border-collapse: collapse;", "border-collapse: separate;\n  border-spacing: 0;")],
)
patch(
    "admin.css",
    ".ad-table thead th",
    [("border-bottom: 1px solid var(--sfi-div);", "background: var(--sfi-surface-2);")],
    append_extra="""

.ad-table thead th:first-child {
  border-radius: 10px 0 0 10px;
}

.ad-table thead th:last-child {
  border-radius: 0 10px 10px 0;
}""",
)
patch(
    "admin.css",
    ".ad-table tbody td",
    [("border-bottom: 1px solid var(--sfi-line);", "")],
)
patch(
    "admin.css",
    ".ad-table tbody tr:hover",
    [("background: var(--sfi-surface);", "background: var(--sfi-surface-2);")],
)

# ---------- .cmp-table (comparaison) ----------
patch(
    "comparaison.css",
    ".cmp-table",
    [("border-collapse: collapse;", "border-collapse: separate;\n  border-spacing: 0;")],
)
patch(
    "comparaison.css",
    ".cmp-table thead th",
    [("border-bottom: 1px solid var(--sfi-div);", "background: var(--sfi-surface-2);")],
    append_extra="""

.cmp-table thead th:first-child {
  border-radius: 10px 0 0 10px;
}

.cmp-table thead th:last-child {
  border-radius: 0 10px 10px 0;
}""",
)
patch(
    "comparaison.css",
    ".cmp-table tbody td",
    [("border-bottom: 1px solid var(--sfi-line);", "")],
)

# ---------- .pr-table (imprimantes) ----------
patch(
    "imprimante.css",
    ".pr-table",
    [("border-collapse: collapse;", "border-collapse: separate;\n  border-spacing: 0;")],
)
patch(
    "imprimante.css",
    ".pr-table th",
    [("border-bottom: 1px solid var(--sfi-div);", "background: var(--sfi-surface-2);")],
    append_extra="""

.pr-table thead th:first-child {
  border-radius: 10px 0 0 10px;
}

.pr-table thead th:last-child {
  border-radius: 0 10px 10px 0;
}""",
)
patch(
    "imprimante.css",
    ".pr-table td",
    [("border-bottom: 1px solid var(--sfi-line);", "")],
)
