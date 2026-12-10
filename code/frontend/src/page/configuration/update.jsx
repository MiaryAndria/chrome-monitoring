import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminForm, { AdminField } from "../component/AdminForm";
import {
    getDetailConfiguration,
    updateConfiguration,
} from "../../fonction/configurationFonction";
import "../../css/admin.css";

function ConfigurationUpdate() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [existedCle, setExistedCle] = useState("");
    const [existedIdType, setExistedIdType] = useState("");
    const [existedValeur, setExistedValeur] = useState("");
    const [valeur, setValeur] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const get_detail_configuration = async () => {
        try {
            const detail = await getDetailConfiguration(id);
            if (!detail) return;
            setExistedCle(detail.cle || "");
            setExistedIdType(detail.id_type);
            setExistedValeur(detail.valeur ?? "");
            setValeur(detail.valeur == null ? "" : String(detail.valeur));
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        get_detail_configuration();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const enregistrer = async () => {
        setError("");
        setSubmitting(true);
        const nouvelleValeur = valeur === "" ? existedValeur : valeur;
        try {
            await updateConfiguration(id, existedIdType, nouvelleValeur);
            navigate("/liste/configuration");
        } catch (e) {
            setError(
                e?.response?.data?.error
                || e?.response?.data?.detail
                || "Erreur lors de la mise à jour de la configuration."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AdminForm
            title="Modifier la configuration"
            error={error}
            onCancel={() => navigate("/liste/configuration")}
            onSubmit={enregistrer}
            submitLabel="Mettre à jour"
            submitting={submitting}
        >
            <AdminField label="Type">
                <input
                    type="text"
                    className="ad-form-input"
                    value={existedCle}
                    disabled
                />
            </AdminField>

            <AdminField label="Valeur">
                <input
                    type="text"
                    className="ad-form-input"
                    value={valeur}
                    onChange={(e) => setValeur(e.target.value)}
                    placeholder={existedValeur}
                />
            </AdminField>
        </AdminForm>
    );
}

export default ConfigurationUpdate;
