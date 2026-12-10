import AnimatedNumber from "../../components/AnimatedNumber";
import DonutClair from "../../components/DonutClair";

const NF = new Intl.NumberFormat("fr-FR");

/**
 * Bandeau bento des alertes : total à gauche, camembert + légende à droite,
 * cellules collées (une seule bordure partagée, aucun espace).
 * La légende est purement informative : aucun effet de survol sur le texte.
 */
export default function AlertesBento({ label, total = 0, segments = [] }) {
    const visibles = segments.slice(0, 4);
    const reste = segments.length - visibles.length;

    return (
        <section className="al-bento" aria-label={`${label} et répartition par type`}>
            <div className="al-bento-total">
                <span className="al-bento-label">{label}</span>
                <span className="al-bento-value">
                    <AnimatedNumber value={total || 0} />
                </span>
            </div>

            <div className="al-bento-chart">
                <DonutClair
                    segments={segments}
                    center={<AnimatedNumber value={total || 0} />}
                    sub="alertes"
                    size={182}
                />

                <div className="al-legend">
                    <span className="al-legend-title">Répartition par type</span>

                    {visibles.length === 0 ? (
                        total === 0 ? <span className="al-legend-empty">Aucune donnée</span> : null
                    ) : (
                        visibles.map((p) => (
                            <div className="al-legend-row" key={p.label}>
                                <span className="al-legend-dot" style={{ background: p.color }} />
                                <span className="al-legend-label">{p.label}</span>
                                <span className="al-legend-value">{NF.format(p.value)}</span>
                            </div>
                        ))
                    )}

                    {reste > 0 ? (
                        <span className="al-legend-more">
                            +{reste} autre{reste > 1 ? "s" : ""}
                        </span>
                    ) : null}
                </div>
            </div>
        </section>
    );
}
