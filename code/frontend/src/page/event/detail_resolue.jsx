import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import PageLayout from "../../components/PageLayout";
import EmptyState from "../../components/EmptyState";
import { getDetailEvenement, repasserEvenementActif } from "../../fonction/eventFonction";
import { formatDateTime } from "../../fonction/utils/util";
import EvenementDureeVie from "../component/EvenementDureeVie";
import IAChatPanel from "../component/IAChatPanel";

function DetailEvenementResolu() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [ev, setEv] = useState(null);
    const [loading, setLoading] = useState(true);
    const [nonTrouve, setNonTrouve] = useState(false);
    const [enCours, setEnCours] = useState(false);

    const charger = async () => {
        setLoading(true);
        try {
            const data = await getDetailEvenement(id);
            if (!data) {
                setNonTrouve(true);
            } else {
                (console.info)(Number(data.id_statut) || null);
                setEv(data);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        charger();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);



    if (loading) {
        return (
            <PageLayout title="Événement" subtitle="Détail" titleIcon={AlertTriangle}>
                <div className="space-y-6 animate-pulse">
                    <div className="h-24 rounded-2xl bg-[var(--sfi-surface-2)]" />
                    <div className="h-40 rounded-2xl bg-[var(--sfi-surface-2)]" />
                </div>
            </PageLayout>
        );
    }

    if (nonTrouve || !ev) {
        return (
            <PageLayout title="Événement" subtitle="Détail" titleIcon={AlertTriangle}>
                <EmptyState
                    icon={AlertTriangle}
                    title="Événement introuvable"
                    subtitle="L'événement demandé n'existe pas ou a été supprimé."
                    action={
                        <button onClick={() => navigate(-1)} className="ev-action text-xs">
                            Retour
                        </button>
                    }
                />
            </PageLayout>
        );
    }

    const details = (() => {
        try {
            return typeof ev.details === "string" ? JSON.parse(ev.details) : (ev.details || {});
        } catch {
            return {};
        }
    })();
    const shortType = (ev.type_evenement || "INCONNU").replace("CRASH_TYPE_", "").replace(/_/g, " ");

    const handleRepasserActive = async () => {
        if (enCours) return;
        setEnCours(true);
        try {
            const res = await repasserEvenementActif(Number(id));
            if (res?.ok) {
                navigate("/liste/event");
                return;
            }
        } catch (e) {
            console.warn(e?.response?.data?.error || "Impossible de repasser l'événement en actif.");
        } finally {
            setEnCours(false);
        }
    };

    const utilisateur = details?.last_user || ev.last_user || "utilisateur inconnu";
    const filiale = (ev.filiale || "").replace(/^\//, "") || "—";
    const cause = details?.cause_hint || details?.cause_class || "Aucune cause enregistrée pour cet événement.";
    const analyse = details?.crash_seq
        ? `Séquence de crash n° ${details.crash_seq}${details.minutes_since_boot ? ` · ${details.minutes_since_boot} min après le démarrage` : ""}.`
        : "Événement clôturé. Consultez l'agent IA pour l'analyse détaillée des causes et des conséquences.";

    return (
        <div className="dg">
            <div className="dg-left">
                <header className="dg-head">
                    <div className="dg-head-main">
                        <h1>{shortType}</h1>
                        <span className="dg-date">{formatDateTime(ev.date_evenement)}</span>
                    </div>
                    <span className="dg-state">Résolu</span>
                </header>

                <div className="dg-tiles">
                    <button type="button" className="dg-tile" onClick={() => navigate(`/device/${ev.id_device}`)}>
                        <span className="dg-tile-label">Appareil</span>
                        <strong>{ev.modele || ev.serial_number || "—"}</strong>
                        <span className="dg-tile-sub">{ev.serial_number}</span>
                    </button>
                    <div className="dg-tile">
                        <span className="dg-tile-label">Utilisateur récent</span>
                        <strong>{utilisateur}</strong>
                        <span className="dg-tile-sub">{filiale}</span>
                    </div>
                </div>

                <section className="dg-block">
                    <h2 className="dg-block-title">Cause</h2>
                    <p>{cause}</p>
                </section>

                <section className="dg-block">
                    <h2 className="dg-block-title">Analyse</h2>
                    <p>{analyse}</p>
                </section>

                <EvenementDureeVie eventId={ev.id} />

                <div className="dg-actions">
                    <button
                        type="button"
                        className="dg-resolve"
                        onClick={handleRepasserActive}
                        disabled={enCours}
                    >
                        {enCours ? "Réactivation…" : "Repasser en actif"}
                    </button>
                </div>
            </div>

            <aside className="dg-ia">
                <h2 className="dg-ia-title">L’agent IA qui vous accompagne dans votre diagnostic</h2>
                <p className="dg-ia-sub">Analysez les causes et les conséquences en un clic.</p>
                <div className="dg-ia-body">
                    <IAChatPanel ev={ev} onClose={() => { }} />
                </div>
            </aside>
        </div>
    );
}

export default DetailEvenementResolu;
