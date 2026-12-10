import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Check, Copy, X, ArrowRight } from "lucide-react";
import { getDashboardSummary } from "../fonction/deviceFonction";
import { get5AlertesRecents } from "../fonction/alerteFonction";
import { getListeStatut } from "../fonction/statutFonction";
import { copyToClipboard,ago,chipType} from "../fonction/utils/util";
import { PALETTE, STATUS_COLORS_BY_ID, STATUS_FALLBACK } from "../styles/palette";
import "../css/dashboard.css";

const NF = new Intl.NumberFormat("fr-FR");

/* Compteur animé : 0 -> valeur, easeOutCubic, respecte prefers-reduced-motion */
function AnimatedNumber({ value, duration = 900 }) {
    const target = Number(value) || 0;
    const [current, setCurrent] = useState(0);
    const fromRef = useRef(0);
    const rafRef = useRef(null);

    // Mouvement réduit : on affiche directement la valeur finale
    const afficherDirectement = () => {
        setCurrent(target);
        fromRef.current = target;
    };

    // Animation de la valeur actuelle vers la cible
    const animer = () => {
        const start = performance.now();
        const from = fromRef.current;

        const tick = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setCurrent(from + (target - from) * eased);

            if (p < 1) {
                rafRef.current = requestAnimationFrame(tick);
            } else {
                fromRef.current = target;
            }
        };

        rafRef.current = requestAnimationFrame(tick);
    };

    // Arrête l'animation en cours
    const arreter = () => cancelAnimationFrame(rafRef.current);

    useEffect(() => {
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

        if (reduce) {
            rafRef.current = requestAnimationFrame(afficherDirectement);
        } else {
            animer();
        }

        return arreter;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [target, duration]);

    return NF.format(Math.round(current));
}

const FALLBACK = STATUS_FALLBACK;

function Donut({ segments, center, sub }) {
    const [hover, setHover] = useState(null);
    const total = segments.reduce((acc, x) => acc + x.value, 0) || 1;
    const R = 42;
    const C = 2 * Math.PI * R;

    const parts = segments
        .filter((s) => s.value > 0)
        .reduce((acc, s) => {
            const prev = acc[acc.length - 1];
            acc.push({
                ...s,
                len: (s.value / total) * C,
                offset: prev ? prev.offset + prev.len : 0,
                index: acc.length,
            });
            return acc;
        }, []);

    return (
        <div className="dash-donut-wrap">
            <svg className="dash-donut" viewBox="0 0 100 100" role="img" aria-hidden="true">
                <circle className="dash-donut-track" cx="50" cy="50" r={R} fill="none" strokeWidth="10" />
                {parts.map((s, i) => (
                    <circle
                        key={s.label}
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
                {hover === null ? (
                    <>
                        <span className="dash-donut-number">{center}</span>
                        <span className="dash-donut-label">{sub}</span>
                    </>
                ) : (
                    <>
                        <span className="dash-donut-number" style={{ color: parts[hover].color }}>
                            {NF.format(parts[hover].value)}
                        </span>
                        <span className="dash-donut-label">{parts[hover].label}</span>
                    </>
                )}
            </div>

            {hover !== null && (
                <div className="dash-donut-tip" role="status">
                    <span className="dash-dot" style={{ background: parts[hover].color }} />
                    <span className="dash-donut-tip-label">{parts[hover].label}</span>
                    <span className="dash-donut-tip-value">{NF.format(parts[hover].value)}</span>
                    <span className="dash-donut-tip-pct">
                        {((parts[hover].value / total) * 100).toFixed(1)} %
                    </span>
                </div>
            )}
        </div>
    );
}

function Legend({ items }) {
    return (
        <div className="dash-legend">
            {items.map((it) => {
                const contenu = (
                    <>
                        <span className="dash-dot" style={{ background: it.color }} />
                        <span className="dash-legend-label">{it.label}</span>
                        <span className="dash-legend-value"><AnimatedNumber value={it.value} duration={700} /></span>
                    </>
                );
                return it.onClick ? (
                    <button
                        type="button"
                        className="dash-legend-item dash-hit"
                        key={it.label}
                        onClick={it.onClick}
                        title={`Voir les événements ${it.label}`}
                    >
                        {contenu}
                    </button>
                ) : (
                    <div className="dash-legend-item" key={it.label}>{contenu}</div>
                );
            })}
        </div>
    );
}



const EVENT_TARGET = {
    "KERNEL": "/liste/event?type=CRASH_TYPE_KERNEL",
    "EC": "/liste/event?type=CRASH_TYPE_EMBEDDED_CONTROLLER",
    "APP / WEB": "/liste/event?type=CRASH_TYPE_BROWSER",
    "AUTRES": "/liste/event?type=UNKNOWN",
};

function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();

    const [summary, setSummary] = useState(null);
    const [alertes, setAlertes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(null);
    const [statutsRef, setStatutsRef] = useState([]);
    const [showWelcome, setShowWelcome] = useState(Boolean(location.state?.welcome));

    const chargerDashboard = async () => {
        try {
            const response = await getDashboardSummary();
            setSummary(response);
        } catch (e) {
            console.log(e);
        }
    };

    const chargerAlertes = async () => {
        try {
            const response = await get5AlertesRecents();
            setAlertes(response);
        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        const charger = async () => {
            await chargerDashboard();
            await chargerAlertes();
            const referentiel = await getListeStatut();
            setStatutsRef(referentiel || []);
            setLoading(false);
        };
        charger();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!showWelcome) return;
        const t = setTimeout(() => setShowWelcome(false), 8000);
        return () => clearTimeout(t);
    }, [showWelcome]);

    // Statuts et types
    // On retrouve l'id à partir du libellé renvoyé par la vue, puis on colore
    // par id : renommer un statut ne casse plus la couleur.
    const idParNom = new Map(
        (statutsRef || []).map((s) => [String(s.nom || "").toUpperCase(), s.id])
    );

    const statuts = Object.entries(summary?.repartition_statuts || {}).map(([label, value], i) => {
        const id = idParNom.get(String(label || "").toUpperCase());
        return {
            label,
            value,
            id,
            color: STATUS_COLORS_BY_ID[id] || FALLBACK[i % FALLBACK.length],
        };
    });

    const types = Object.entries(summary?.repartition_types || {})
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    // Événements
    const evenements = Object.entries(summary?.repartition_evenements || {});

    const compterEvenements = (condition) =>
        evenements
            .filter(([type]) => condition((type || "").toUpperCase()))
            .reduce((somme, [, n]) => somme + n, 0);

    const totalEvents = summary?.nb_crashs || 0;
    const kernel = compterEvenements((t) => t.includes("KERNEL"));
    const ec = compterEvenements((t) => ["EMBEDDED", "CONTROLLER", "EC"].some((m) => t.includes(m)));
    const app = compterEvenements((t) => t.endsWith("BROWSER") || t.endsWith("_APP") || t === "APP");
    const autres = Math.max(0, totalEvents - kernel - ec - app);

    // Alertes
    const actives = summary?.alerte_active || 0;
    const resolues = summary?.alerte_resolue || 0;

    const filiales = summary?.nb_filiales || 0;
    const utilisateurs = summary?.nb_utilisateurs_recents || 0;
    const imprimantes = summary?.nb_imprimantes || 0;
    const total = summary?.nb_total_appareils || 0;

    const sommeStatuts = statuts.reduce((somme, s) => somme + s.value, 0);
    const statutTotal = sommeStatuts || total || 1;
    // nb_actifs est calculé côté SQL par identifiant de statut : il reste
    // valable même si le statut est renommé (ex. « ACTIVE » → « mandeha »).
    const nbActifs = summary?.nb_actifs
        ?? statuts.find((s) => s.label?.toUpperCase() === "ACTIVE")?.value
        ?? 0;
    const actifPct = total ? (nbActifs / total) * 100 : 0;

    const eventSegments = [
        { label: "KERNEL", value: kernel, color: PALETTE.critical },
        { label: "EC", value: ec, color: PALETTE.warning },
        { label: "APP / WEB", value: app, color: PALETTE.teal500 },
        { label: "AUTRES", value: autres, color: PALETTE.slate },
    ].filter((s) => s.value > 0);

    const alertSegments = [
        { label: "ACTIVES", value: actives, color: PALETTE.critical },
        { label: "RÉSOLUES", value: resolues, color: PALETTE.success },
    ].filter((s) => s.value > 0);

    const copy = async (a) => {
        const ok = await copyToClipboard(a.serial_number);
        if (!ok) return;
        setCopied(a.id);
        setTimeout(() => setCopied(null), 1800);
    };

    return (
        <div className="dash">
            {/* ---------------------------------------------------- bande */}
            <section className="dash-band">
                <div className="dash-band-grid">
                    <button type="button" className="dash-band-cell dash-band-cell--btn" onClick={() => navigate("/filiale")}>
                        <span className="dash-band-label">Nombre de filiales</span>
                        <strong className="dash-band-value"><AnimatedNumber value={filiales} /></strong>
                    </button>
                    <button type="button" className="dash-band-cell dash-band-cell--btn" onClick={() => navigate("/entreprise/utilisateurs")}>
                        <span className="dash-band-label">Nombre d'utilisateurs récents</span>
                        <strong className="dash-band-value"><AnimatedNumber value={utilisateurs} /></strong>
                    </button>
                    <button type="button" className="dash-band-cell dash-band-cell--btn" onClick={() => navigate("/imprimantes")}>
                        <span className="dash-band-label">Nombre d'imprimantes</span>
                        <strong className="dash-band-value"><AnimatedNumber value={imprimantes} /></strong>
                    </button>
                    <button type="button" className="dash-band-cell dash-band-cell--btn" onClick={() => navigate("/liste/device")}>
                        <span className="dash-band-label">Nombre d'appareils</span>
                        <strong className="dash-band-value"><AnimatedNumber value={total} /></strong>
                    </button>
                </div>
            </section>

            {showWelcome && (
                <div className="dash-welcome">
                    <span>Compte créé avec succès. Votre accès par défaut est en lecture seule.</span>
                    <button type="button" onClick={() => setShowWelcome(false)} aria-label="Fermer">
                        <X size={15} />
                    </button>
                </div>
            )}

            {/* ---------------------------------------------------- surface bento */}
            <div className="dash-surface">
                <div className="dash-grid">

                    {/* Événements */}
                    <article className="dash-cell">
                        <div className="dash-cell-head">
                            <h2 className="dash-cell-title">Nombre d'événements</h2>
                            <span className="dash-cell-note">{NF.format(totalEvents)}</span>
                        </div>
                        <button type="button" className="dash-cell-value dash-hit" onClick={() => navigate("/liste/event")}><AnimatedNumber value={totalEvents} /></button>
                        <span className="dash-cell-sub">collectés sur la période</span>
                        <Donut
                            segments={eventSegments}
                            center={<AnimatedNumber value={totalEvents} />}
                            sub="au total"
                        />
                        <Legend items={eventSegments.map((it) => ({ ...it, onClick: () => navigate(EVENT_TARGET[it.label] || "/liste/event") }))} />
                    </article>

                    {/* Alertes */}
                    <article className="dash-cell">
                        <div className="dash-cell-head">
                            <h2 className="dash-cell-title">Nombre d'alertes</h2>
                            <span className="dash-cell-note">{NF.format(resolues)} résolues</span>
                        </div>
                        <button type="button" className="dash-cell-value dash-hit" onClick={() => navigate("/alerte/device")}><AnimatedNumber value={actives} /></button>
                        <span className="dash-cell-sub">en attente de traitement</span>
                        <Donut
                            segments={alertSegments}
                            center={<AnimatedNumber value={actives} />}
                            sub="alertes"
                        />
                        <Legend items={alertSegments.map((it) => ({ ...it, onClick: () => navigate(it.label === "ACTIVES" ? "/alerte/device" : "/alerte/device/resolue") }))} />
                    </article>

                    {/* Statuts */}
                    <article className="dash-cell">
                        <div className="dash-cell-head">
                            <h2 className="dash-cell-title">Nombre d'appareils par statut</h2>
                            <span className="dash-cell-note">{NF.format(total)}</span>
                        </div>
                        <button type="button" className="dash-cell-value dash-hit" onClick={() => navigate("/liste/device")}><AnimatedNumber value={total} /></button>
                        <span className="dash-cell-sub">
                            {actifPct.toFixed(1)} % actifs · {total - nbActifs} à traiter
                        </span>
                        <div className="dash-split-bar">
                            {statuts.map((s, i) => (
                                <span
                                    key={i}
                                    className="dash-split-seg"
                                    style={{ width: `${(s.value / statutTotal) * 100}%`, background: s.color }}
                                />
                            ))}
                        </div>
                        {statuts.length === 0 && <p className="dash-empty">Aucun appareil enregistré.</p>}
                        {statuts.map((s, i) => (
                            <button type="button" className="dash-status-row dash-hit" key={i} onClick={() => navigate(`/liste/device?status=${encodeURIComponent(s.label)}`)}>
                                <span className="dash-dot" style={{ background: s.color }} />
                                <span className="dash-status-label">{s.label}</span>
                                <span className="dash-status-value"><AnimatedNumber value={s.value} duration={700} /></span>
                                <span className="dash-status-pct">{((s.value / statutTotal) * 100).toFixed(1)} %</span>
                            </button>
                        ))}
                    </article>

                    {/* Modèles */}
                    <article className="dash-cell">
                        <div className="dash-cell-head">
                            <h2 className="dash-cell-title">Modèles d'appareils</h2>
                            <button type="button" className="dash-link" onClick={() => navigate("/liste/device")}>
                                Voir <ArrowRight size={12} />
                            </button>
                        </div>
                        {types.length === 0 && <p className="dash-empty">Aucun modèle identifié.</p>}
                        {types.map(([name, count], i) => (
                            <button type="button" className="dash-model-row dash-hit" key={name} onClick={() => navigate(`/liste/device?type=${encodeURIComponent(name)}`)}>
                                <div className="dash-model-top">
                                    <span className="dash-model-name" title={name}>{name}</span>
                                    <span className="dash-model-count"><AnimatedNumber value={count} duration={700} /></span>
                                </div>
                                <div className="dash-model-bar">
                                    <span
                                        className={i === 0 ? "" : "is-muted"}
                                        style={{ width: `${types[0] ? (count / types[0][1]) * 100 : 0}%` }}
                                    />
                                </div>
                            </button>
                        ))}
                    </article>

                    {/* Alertes récentes */}
                    <article className="dash-cell dash-cell--recent">
                        <div className="dash-cell-head">
                            <h2 className="dash-cell-title">Alertes récentes</h2>
                            <button type="button" className="dash-link" onClick={() => navigate("/alerte/device")}>
                                Voir toutes les alertes <ArrowRight size={12} />
                            </button>
                        </div>

                        {loading ? (
                            <p className="dash-empty">Chargement des alertes…</p>
                        ) : alertes.length === 0 ? (
                            <p className="dash-empty">Aucune alerte récente.</p>
                        ) : (
                            <div className="dash-table">
                                <div className="dash-tr dash-tr--head">
                                    <span className="dash-th">Série</span>
                                    <span className="dash-th">Type</span>
                                    <span className="dash-th">Utilisateur</span>
                                    <span className="dash-th">Date</span>
                                    <span className="dash-th" style={{ textAlign: "right" }}>Ancienneté</span>
                                </div>
                                {alertes.slice(0, 5).map((a) => {
                                    const chip = chipType(a.type);
                                    return (
                                        <div className="dash-tr" key={a.id}>
                                            <span className="dash-serial">
                                                <span>{a.serial_number || "—"}</span>
                                                <button
                                                    type="button"
                                                    className="dash-copy"
                                                    onClick={() => copy(a)}
                                                    title="Copier le numéro de série"
                                                    aria-label="Copier le numéro de série"
                                                >
                                                    {copied === a.id ? <Check size={13} /> : <Copy size={13} />}
                                                </button>
                                            </span>
                                            <span>
                                                <span className={chip.warm ? "dash-chip dash-chip--warm" : "dash-chip"}>
                                                    {chip.label}
                                                </span>
                                            </span>
                                            <span className="dash-user">{a.utilisateur_recent ?? "utilisateur inconnu"}</span>
                                            <span className="dash-date">
                                                {a.date ? new Date(a.date).toLocaleString("fr-FR", {
                                                    day: "2-digit", month: "2-digit",
                                                    hour: "2-digit", minute: "2-digit",
                                                }) : "—"}
                                            </span>
                                            <span className="dash-ago">{ago(a.date)}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </article>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;