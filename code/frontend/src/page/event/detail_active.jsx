import { AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PageLayout from "../../components/PageLayout";
import EmptyState from "../../components/EmptyState";
import { getDetailEvenement, marquerEvenementResolu } from "../../fonction/eventFonction";
import { formatDateTime } from "../../fonction/utils/util";
import EvenementDureeVie from "../component/EvenementDureeVie";
import IAChatPanel from "../component/IAChatPanel";
import { eventTypeStyle } from "../../styles/palette";


const getStyle = (type) => ({ text: eventTypeStyle(type).ink });

function DetailEvenement() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [ev, setEv] = useState(null);
    const [loading, setLoading] = useState(true);
    const [nonTrouve, setNonTrouve] = useState(false);
        const [enCours, setEnCours] = useState(false);
    const [statut, setStatut] = useState(null);
    const [, setErreur] = useState("");

    const charger = async () => {
        setLoading(true);
        setErreur("");
        try {
            const data = await getDetailEvenement(id);
            if (!data) {
                setNonTrouve(true);
            } else {
                setStatut(Number(data.id_statut) || null);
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

    const handleMarquerResolu = async () => {
        setEnCours(true);
        setErreur("");
        try {
            const res = await marquerEvenementResolu(Number(id));
            if (res?.ok) {
                setEnCours(false);
                navigate('/liste/event');
                return;
            }
        } catch (e) {
            setErreur(e?.response?.data?.error || "Une erreur est survenue lors de la mise à jour du statut.");
            setEnCours(false);
            return;
        }
        setEnCours(false);
        setErreur("Impossible de mettre à jour le statut de l'événement.");
    };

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

    const style = getStyle(ev.type_evenement);
    const shortType = (ev.type_evenement || "INCONNU").replace("CRASH_TYPE_", "").replace(/_/g, " ");

    const cause = ev.cause_class || ev.cause || details?.cause || details?.cause_class
        || "Le Chromebook s’est arr\u00eat\u00e9 sans suivre la proc\u00e9dure normale. V\u00e9rifiez la batterie et sensibilisez les utilisateurs \u00e0 utiliser le bouton Arr\u00eater de l’interface.";

    const analyse = ev.analyse || ev.analysis || ev.description
        || details?.analyse || details?.analysis || details?.consequence
        || details?.description || details?.explication
        || "Arr\u00eat pr\u00e9c\u00e9dent non standard (coupure courant / extinction forc\u00e9e / plantage). Analysez la cause avec l’agent IA.";

    const utilisateur = ev.last_user || ev.utilisateur_recent || ev.utilisateur
        || details?.utilisateur_recent || details?.last_user || "utilisateur inconnu";

    const filiale = (ev.filiale || ev.org_unit_path || details?.filiale || "")
        .replace(/^\//, "") || "\u2014";

    return (
        <div className="dg">
            <div className="dg-left">
                <header className="dg-head">
                    <div className="dg-head-main">
                        <h1 style={{ color: style.text }}>{shortType}</h1>
                        <span className="dg-date">{formatDateTime(ev.date_evenement)}</span>
                    </div>
                    <span className={statut === 1 ? "dg-state is-open" : "dg-state"}>
                        {statut === 1 ? "Actif" : "Résolu"}
                    </span>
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
                        onClick={handleMarquerResolu}
                        disabled={enCours || statut !== 1}
                    >
                        {enCours ? "Résolution…" : "Marquer comme résolu"}
                    </button>
                </div>
            </div>

            <aside className="dg-ia">
                <div className="dg-ia-body">
                    <IAChatPanel ev={ev} />
                </div>
            </aside>
        </div>
    );
}

export default DetailEvenement;
