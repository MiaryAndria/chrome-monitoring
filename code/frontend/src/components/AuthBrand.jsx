/**
 * Panneau de marque commun aux écrans d'authentification (connexion, inscription).
 * Navy + grille 28 px + courbe de signal, texte en bas de panneau.
 */
export default function AuthBrand({ subtitle }) {
    return (
        <aside className="login-brand">
            <svg
                className="login-signal"
                viewBox="0 0 400 300"
                preserveAspectRatio="none"
                aria-hidden="true"
                focusable="false"
            >
                <polyline
                    points="0,268 30,250 54,276 84,214 112,240 142,184 170,208 200,148 228,174 256,118 286,142 316,90 344,108 374,64 400,76"
                    fill="none"
                    stroke="#74D6B7"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                />
                <g fill="#74D6B7">
                    <circle cx="84" cy="214" r="2.6" />
                    <circle cx="142" cy="184" r="2.6" />
                    <circle cx="200" cy="148" r="2.6" />
                    <circle cx="256" cy="118" r="2.6" />
                    <circle cx="316" cy="90" r="2.6" />
                </g>
            </svg>

            <div className="login-brand-scrim" aria-hidden="true" />

            <div className="login-brand-copy">
                <h2>
                    <span className="brand-line">Bienvenue</span>
                    <span className="brand-line">sur notre plateforme</span>
                    <span className="brand-accent">de monitoring</span>
                </h2>
                <p>{subtitle}</p>
            </div>
        </aside>
    );
}
