import pathlib

# 1) Rétablir les filets du menu d'alertes (navbar)
p = pathlib.Path("src/css/navbar.css")
t = p.read_text(encoding="utf-8")
t = t.replace(
    """  padding: 12px 12px 11px;
  background: var(--sfi-surface);""",
    """  padding: 12px 12px 11px;
  border-bottom: 1px solid var(--sfi-line);
  background: var(--sfi-surface);""",
)
t = t.replace(
    """  padding: 10px 12px;
  border: 0;""",
    """  padding: 10px 12px;
  border: 0;
  border-top: 1px solid var(--sfi-line);""",
)
p.write_text(t, encoding="utf-8")
print("navbar alerte-head/footer rétablis")

# 2) Tableau utilisateurs : aucune ligne
gt = pathlib.Path("src/components/GenericTable.jsx")
t = gt.read_text(encoding="utf-8")
t = t.replace(
    "export default function GenericTable({ columns, data, onRowClick }) {",
    "export default function GenericTable({ columns, data, onRowClick, flat = false }) {",
)
t = t.replace(
    '<thead className="text-[10px] uppercase bg-[var(--sfi-surface-2)] text-[var(--sfi-slate)] border-b border-[var(--sfi-line)] tracking-wider font-semibold">',
    '<thead className={`text-[10px] uppercase bg-[var(--sfi-surface-2)] text-[var(--sfi-slate)] tracking-wider font-semibold ${flat ? "" : "border-b border-[var(--sfi-line)]"}`}>',
)
t = t.replace(
    '<tbody className="divide-y divide-[var(--sfi-line)]">',
    '<tbody className={flat ? "" : "divide-y divide-[var(--sfi-line)]"}>',
)
gt.write_text(t, encoding="utf-8")
print("GenericTable: option flat ajoutée")

# 3) La liste utilisateurs utilise la version sans lignes
u = pathlib.Path("src/page/entreprise/utilisateurs.jsx")
t = u.read_text(encoding="utf-8")
t = t.replace(
    "<GenericTable columns={colonnes} data={utilisateurs} />",
    "<GenericTable columns={colonnes} data={utilisateurs} flat />",
)
u.write_text(t, encoding="utf-8")
print("utilisateurs.jsx: flat activé")
