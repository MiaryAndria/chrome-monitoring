import { useState } from "react";

const NF = new Intl.NumberFormat("fr-FR");

/**
 * Camembert clair avec effet de survol : la part survolée s'épaissit et le
 * centre affiche sa valeur et son libellé.
 */
export default function DonutClair({ segments = [], center, sub, size = 172 }) {
    const [hover, setHover] = useState(null);
    const total = segments.reduce((acc, s) => acc + (Number(s.value) || 0), 0);
    const R = 42;
    const C = 2 * Math.PI * R;

    /* Part minimale : une part non nulle occupe au moins 2 % du cercle,
       sinon les types très minoritaires (ex. CPU à 8 sur 7 218) resteraient
       invisibles. Les parts déjà plus grandes sont réduites proportionnellement
       pour que le total fasse toujours un tour complet. */
    const MIN_PART = 0.02;

    const bruts = segments
        .filter((s) => Number(s.value) > 0)
        .map((s) => {
            const value = Number(s.value);
            return { ...s, value, len: (value / (total || 1)) * C };
        });

    const plancher = MIN_PART * C;
    const ajustes = bruts.map((s) => (s.len < plancher ? plancher : s.len));
    const somme = ajustes.reduce((a, b) => a + b, 0) || 1;
    const facteur = C / somme;

    let depart = 0;
    const parts = bruts.map((s, i) => {
        const len = ajustes[i] * facteur;
        const part = { ...s, len, offset: depart };
        depart += len;
        return part;
    });

    return (
        <div className="dash-donut-wrap" style={{ width: size, height: size }}>
            <svg className="dash-donut" viewBox="0 0 100 100" role="img" aria-hidden="true">
                <circle className="dash-donut-track" cx="50" cy="50" r={R} fill="none" strokeWidth="10" />
                {parts.map((s, i) => (
                    <circle
                        key={s.label ?? i}
                        cx="50"
                        cy="50"
                        r={R}
                        fill="none"
                        stroke={s.color}
                        strokeWidth={hover === i ? 13 : 10}
                        strokeDasharray={`${Math.max(s.len - 1.2, 0.9)} ${C}`}
                        strokeDashoffset={-s.offset}
                        className="dash-donut-seg"
                        onMouseEnter={() => setHover(i)}
                        onMouseLeave={() => setHover(null)}
                    />
                ))}
            </svg>

            <div className="dash-donut-center">
                {/* Le total reste monté (caché au survol) : son animation ne
                    recommence pas quand on quitte un segment. */}
                <span className={`dash-donut-number${hover !== null ? " is-hidden" : ""}`}>
                    {center ?? NF.format(total)}
                </span>
                {hover !== null && (
                    <span className="dash-donut-number" style={{ color: parts[hover].color }}>
                        {NF.format(parts[hover].value)}
                    </span>
                )}
                <span className="dash-donut-label">
                    {hover === null ? sub : parts[hover].label}
                </span>
            </div>
        </div>
    );
}
