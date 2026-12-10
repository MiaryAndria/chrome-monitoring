import pathlib
import re

PAGES = [
    ("src/page/alerte/device/resolue.jsx", "getListeAlerteResoluePage"),
    ("src/page/alerte/device/liste.jsx", "getListeAlertePage"),
]

for chemin, api in PAGES:
    p = pathlib.Path(chemin)
    t = p.read_text(encoding="utf-8")

    # 1) remplacer chargerStats par des compteurs par type (page_size = 1)
    debut = t.index("    const chargerStats = async () => {")
    fin = t.index("    useEffect(() => {", debut)
    nouveau = f'''    // Répartition par type : un appel minuscule par type (page_size = 1) et on
    // ne lit que le champ `total`. Beaucoup plus rapide que de parcourir les
    // milliers de lignes ; le résidu éventuel devient « AUTRES ».
    const chargerStats = async () => {{
        try {{
            setStatsTypes([]);
            const valeurs = types
                .map((t) => (typeof t === "string" ? t : (t && (t.type || t.nom)) || ""))
                .filter(Boolean);
            const cibles = applique.type !== "TOUS" ? [applique.type] : valeurs;
            if (!cibles.length) return;

            const base = {{
                page: 1,
                page_size: 1,
                date_debut: datetimeDebut || undefined,
                date_fin: datetimeFin || undefined,
                search: applique.search || undefined,
                filiale: applique.filiale || undefined,
                utilisateur_recent: applique.user || undefined,
            }};

            const reponses = await Promise.all(
                cibles.map((v) => {api}({{ ...base, type: v }}))
            );

            setStatsTypes(
                cibles
                    .map((v, i) => ({{
                        label: String(v).replace("ALERTE_", ""),
                        value: Number(reponses[i]?.total) || 0,
                    }}))
                    .filter((x) => x.value > 0)
            );
        }} catch (e) {{
            console.log(e);
        }}
    }};

'''
    t = t[:debut] + nouveau + t[fin:]

    # 2) dépendance `types` pour relancer quand la liste des types arrive
    t = t.replace(
        "}, [datetimeDebut, datetimeFin, applique.search, applique.filiale, applique.user, applique.type]);",
        "}, [types, datetimeDebut, datetimeFin, applique.search, applique.filiale, applique.user, applique.type]);",
    )

    # 3) parType : ajouter le résidu « AUTRES » pour que la somme = total
    ancien_par_type = '''    // Une seule source : les statistiques complètes. Pas de repli sur la page
    // courante, sinon le camembert se redessine deux fois (effet de rotation).
    const parType = useMemo(
        () => statsTypes.map((p) => ({ ...p, color: alertFill(p.label) })),
        [statsTypes]
    );'''
    nouveau_par_type = '''    // Une seule source : les compteurs par type. Le résidu éventuel (types
    // inconnus) est ajouté en « AUTRES » pour que la somme égale le total.
    const parType = useMemo(() => {
        const base = [...statsTypes];
        const somme = base.reduce((acc, p) => acc + p.value, 0);
        const reste = Math.max(0, (total || 0) - somme);
        if (reste > 0) base.push({ label: "AUTRES", value: reste });
        return base
            .sort((a, b) => b.value - a.value)
            .map((p) => ({ ...p, color: alertFill(p.label) }));
    }, [statsTypes, total]);'''
    t = t.replace(ancien_par_type, nouveau_par_type)

    p.write_text(t, encoding="utf-8")
    print(chemin, "ok | statsTypes:", t.count("statsTypes"))
