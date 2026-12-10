import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ComparaisonView from "./ComparaisonView";
import { getComparaisonDetail } from "../../fonction/comparaisonFonction";
import "../../css/events.css";
import "../../css/admin.css";
import "../../css/comparaison.css";

function ComparaisonDetail() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [detail, setDetail] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState("");

    const chargerDetail = async () => {
        setChargement(true);
        setErreur("");
        try {
            const data = await getComparaisonDetail(id);
            setDetail(data || null);
        } catch (e) {
            setErreur(
                e?.response?.data?.error
                || e?.response?.data?.detail
                || "Comparaison introuvable."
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

    const labels = detail
        ? {
            a: `${detail.device_a || detail.id_device_a || "—"} · ${detail.version_a || "—"}`,
            b: `${detail.device_b || detail.id_device_b || "—"} · ${detail.version_b || "—"}`,
        }
        : { a: "A", b: "B" };

    return (
        <div className="ev ad-list cmpd-page">
            <div className="cmpd-shell">
                <button
                    type="button"
                    className="cmpd-back"
                    onClick={() => navigate("/comparaison/liste")}
                    aria-label="Retour à la liste des comparaisons"
                >
                    <ArrowLeft size={17} />
                </button>

                {chargement ? (
                    <div className="cmpd-state">Chargement de la comparaison…</div>
                ) : erreur ? (
                    <div className="cmpd-state">{erreur}</div>
                ) : !detail ? (
                    <div className="cmpd-state">Comparaison introuvable.</div>
                ) : detail.resultat ? (
                    <ComparaisonView
                        resultat={detail.resultat}
                        labels={labels}
                        comparaisonId={id}
                    />
                ) : (
                    <div className="cmpd-state">Aucun résultat enregistré pour cette comparaison.</div>
                )}
            </div>
        </div>
    );
}

export default ComparaisonDetail;
