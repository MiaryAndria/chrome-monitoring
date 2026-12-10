import pathlib

p = pathlib.Path("src/fonction/utils/util.jsx")
t = p.read_text(encoding="utf-8")

debut = t.index("function StatutBadge({ statut }) {")
fin = t.index("const humaniserEtape")

bloc = '''function StatutBadge({ statut }) {
    return (
        <span className={`sy-badge sy-badge--${tonStatut(statut)}`}>
            <span className="sy-badge-dot" aria-hidden="true" />
            {libelleStatut(statut)}
        </span>
    );
}

function formatDuree(valeur) {
    if (valeur === null || valeur === undefined || valeur === '') return '—';
    const n = Number(valeur);
    if (!Number.isFinite(n)) return '—';
    if (n < 90) return `${Math.round(n)}s`;
    const minutes = Math.floor(n / 60);
    const secondes = Math.round(n % 60);
    return `${minutes}m ${String(secondes).padStart(2, '0')}s`;
}

/** Le journal peut arriver en objet JSON (jsonb) ou, selon le driver, en chaîne JSON. */
function normaliserJournal(journal) {
    if (!journal) return {};
    if (typeof journal === 'string') {
        try {
            return JSON.parse(journal);
        } catch {
            return {};
        }
    }
    return journal;
}

/** Récupère les étapes depuis journal.etapes_s et les lignes de log « [étape] 12.3s ». */
function extraireEtapes(journalBrut) {
    const journal = normaliserJournal(journalBrut);
    const etapes = {};

    (journal.logs || []).forEach((log) => {
        const match = /^\\[([^\\]]+)\\]\\s*([\\d.,]+)\\s*s$/.exec(String(log?.message || '').trim());
        if (!match) return;
        const valeur = Number(match[2].replace(',', '.'));
        if (Number.isFinite(valeur)) etapes[match[1]] = valeur;
    });

    Object.entries(journal.etapes_s || {}).forEach(([cle, valeur]) => {
        const n = Number(valeur);
        if (Number.isFinite(n)) etapes[cle] = n;
    });

    return etapes;
}

'''

t = t[:debut] + bloc + t[fin:]
p.write_text(t, encoding="utf-8")
print("bloc dédupliqué | StatutBadge:", t.count("function StatutBadge"), "| formatDuree:", t.count("function formatDuree"))
