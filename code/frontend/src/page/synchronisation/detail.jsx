import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getDetailSynchronisation } from "../../fonction/synchronisationFonction";
import { formatDateTime, formatSecondes, tonStatut } from "../../fonction/utils/util";
import "../../css/events.css";
import "../../css/synchronisation.css";

const NF = new Intl.NumberFormat("fr-FR");

const ETAPES = [
    { key: "google_total_parallele", label: "Récupération données depuis Google" },
    { key: "db_telemetrie", label: "Telemetry device" },
    { key: "db_evenements", label: "Telemetry événements" },
];


function DetailSynchronisation() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [detail, setDetail] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState("");

    const chargerDetail = async () => {
        setChargement(true);
        setErreur("");
        try {
            const data = await getDetailSynchronisation(id);
            setDetail(data || null);
        } catch (e) {
            setErreur(
                e?.response?.data?.error
                || e?.response?.data?.detail
                || "Synchronisation introuvable."
            );
        } finally {
            setChargement(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        chargerDetail();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (chargement) {
        return (
            <div className="ev syd-page">
                <div className="syd-shell">
                    <div className="syd-card syd-state">Chargement de la synchronisation…</div>
                </div>
            </div>
        );
    }

    if (erreur || !detail) {
        return (
            <div className="ev syd-page">
                <div className="syd-shell">
                    <div className="syd-card syd-state">{erreur || "Synchronisation introuvable."}</div>
                </div>
            </div>
        );
    }

    const journal = detail.journal || {};
    const compteurs = journal.compteurs || {};
    const erreurs = Array.isArray(journal.erreurs) ? journal.erreurs : [];
    const logs = Array.isArray(journal.logs) ? journal.logs : [];
    const etapes = journal.etapes_s || {};
    const duree = journal.duree_totale_s ?? detail.duree_s;
    const statut = String(detail.statut || "").toUpperCase() || "—";
    const ton = tonStatut(statut);
    const entreesCompteurs = Object.entries(compteurs);
    const getEtapesAffichees = () => {
        const resultat = [];
        for (const etape of ETAPES) {
            resultat.push({ ...etape, valeur: etapes[etape.key] });
        }
        return resultat;
    };

    // Vrai si la clé fait partie des étapes connues
    const estEtapeConnue = (cle) => {
        for (const etape of ETAPES) {
            if (etape.key === cle) return true;
        }
        return false;
    };

    // Étapes présentes dans le journal mais absentes de la liste connue
    const getAutresEtapes = () => {
        const resultat = [];
        for (const [cle, valeur] of Object.entries(etapes)) {
            if (estEtapeConnue(cle)) continue;
            resultat.push({
                key: cle,
                label: cle.replace(/_/g, " "),
                valeur,
            });
        }
        return resultat;
    };

    const etapesAffichees = getEtapesAffichees();
    const autresEtapes = getAutresEtapes();

    return (
        <div className="ev syd-page">
            <div className="syd-shell">
                <button
                    type="button"
                    className="syd-back"
                    onClick={() => navigate("/liste/synchronisation")}
                >
                    <ArrowLeft size={15} /> Retour
                </button>

                <section className="syd-bento">
                    <header className="syd-head">
                        <div className="syd-head-top">
                            <h1 className="syd-title">
                                Synchronisation <span>#{detail.id}</span>
                            </h1>
                            <span className={`syd-status is-${ton}`}>{statut}</span>
                        </div>

                        <div className="syd-meta">
                            <div className="syd-meta-item">
                                <span>Source</span>
                                <strong>{detail.source || "—"}</strong>
                            </div>
                            <div className="syd-meta-item">
                                <span>Fenêtre début</span>
                                <strong>{formatDateTime(detail.fenetre_debut)}</strong>
                            </div>
                            <div className="syd-meta-item">
                                <span>Lignes</span>
                                <strong>{NF.format(detail.nb_lignes || 0)} lignes</strong>
                            </div>
                            <div className="syd-meta-item">
                                <span>Fenêtre fin</span>
                                <strong>{formatDateTime(detail.fenetre_fin)}</strong>
                            </div>
                        </div>
                    </header>

                    <div className="syd-body">
                        <div className="syd-grid-two">
                            <section className="syd-cell syd-dates">
                                <div className="syd-dates-top">
                                    <div className="syd-date-item">
                                        <span>Date début</span>
                                        <strong>{formatDateTime(detail.date_debut)}</strong>
                                    </div>
                                    <div className="syd-date-item">
                                        <span>Date fin</span>
                                        <strong>{formatDateTime(detail.date_fin)}</strong>
                                    </div>
                                </div>
                                <div className="syd-duration">
                                    <span>Durée</span>
                                    <strong>{formatSecondes(duree)}</strong>
                                </div>
                            </section>

                            <section className="syd-cell syd-steps-cell">
                                <h2 className="syd-card-title">Durée(s) par étape</h2>
                                <ul className="syd-steps">
                                    {[...etapesAffichees, ...autresEtapes].map((etape) => (
                                        <li key={etape.key} className="syd-step">
                                            <span>{etape.label}</span>
                                            <strong>{formatSecondes(etape.valeur)}</strong>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        </div>

                        <div className="syd-grid-three">
                            <section className="syd-cell">
                                <h2 className="syd-card-title">Compteurs</h2>
                                {entreesCompteurs.length === 0 ? (
                                    <p className="syd-empty">Aucune donnée disponible</p>
                                ) : (
                                    <ul className="syd-kv">
                                        {entreesCompteurs.map(([cle, valeur]) => (
                                            <li key={cle}>
                                                <span>{cle}</span>
                                                <strong>{String(valeur)}</strong>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>

                            <section className="syd-cell">
                                <h2 className="syd-card-title">Erreurs ({erreurs.length})</h2>
                                {erreurs.length === 0 ? (
                                    <p className="syd-empty">Aucune erreur</p>
                                ) : (
                                    <ul className="syd-errors">
                                        {erreurs.map((err, index) => (
                                            <li key={index}>
                                                <strong>{err.etape || "—"}</strong>
                                                <span>{err.message || "—"}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>

                            <section className="syd-cell">
                                <h2 className="syd-card-title">Logs ({logs.length})</h2>
                                {logs.length === 0 ? (
                                    <p className="syd-empty">Aucune donnée de log disponible</p>
                                ) : (
                                    <ul className="syd-logs">
                                        {logs.map((log, index) => (
                                            <li key={index}>
                                                <span>{formatDateTime(log.ts)}</span>
                                                <em>{log.niveau || "INFO"}</em>
                                                <p>{log.message || "—"}</p>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        </div>
                    </div>

                    {detail.message ? (
                        <p className="syd-message">{detail.message}</p>
                    ) : null}
                </section>
            </div>
        </div>
    );
}

export default DetailSynchronisation;
