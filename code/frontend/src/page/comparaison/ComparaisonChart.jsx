import { formatPct } from "../../fonction/utils/util";

const largeur = (value) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(100, n));
};

function ComparaisonChart({ resultat, labels }) {
    if (!resultat) return null;

    const lignes = [
        {
            metrique: "CPU",
            a: resultat.cpu?.usage?.a?.moyenne ?? null,
            b: resultat.cpu?.usage?.b?.moyenne ?? null,
        },
        {
            metrique: "RAM",
            a: resultat.ram?.usage?.a?.moyenne_pct ?? null,
            b: resultat.ram?.usage?.b?.moyenne_pct ?? null,
        },
    ];

    const aucuneDonnee = lignes.every((ligne) => ligne.a == null && ligne.b == null);
    if (aucuneDonnee) {
        return (
            <section className="cmpr-chart">
                <p className="cmpr-sub">Aucune donnée d’usage à afficher.</p>
            </section>
        );
    }

    return (
        <section className="cmpr-chart">
            <div className="cmpr-chart-head">
                <span>Usage moyen comparé</span>
                <div className="cmpr-legend">
                    <span title={labels?.a}><i className="is-a" /> A · {labels?.a || "—"}</span>
                    <span title={labels?.b}><i className="is-b" /> B · {labels?.b || "—"}</span>
                </div>
            </div>

            {lignes.map((ligne) => (
                <div className="cmpr-chart-row" key={ligne.metrique}>
                    <span className="cmpr-chart-label">{ligne.metrique}</span>
                    <div className="cmpr-chart-bars">
                        <div className="cmpr-chart-line">
                            <span className="cmpr-chart-tag is-a" />
                            <div className="cmpr-chart-track">
                                <span className="cmpr-chart-fill is-a" style={{ width: `${largeur(ligne.a)}%` }} />
                            </div>
                            <span className="cmpr-chart-value">{formatPct(ligne.a)}</span>
                        </div>
                        <div className="cmpr-chart-line">
                            <span className="cmpr-chart-tag is-b" />
                            <div className="cmpr-chart-track">
                                <span className="cmpr-chart-fill is-b" style={{ width: `${largeur(ligne.b)}%` }} />
                            </div>
                            <span className="cmpr-chart-value">{formatPct(ligne.b)}</span>
                        </div>
                    </div>
                </div>
            ))}
        </section>
    );
}

export default ComparaisonChart;
