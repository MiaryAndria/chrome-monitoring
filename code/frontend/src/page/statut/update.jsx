import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminForm, { AdminField } from "../component/AdminForm";
import { getDetailStatut, updateStatut } from "../../fonction/statutFonction";
import "../../css/admin.css";

function StatutUpdate() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [existedNom, setExistedNom] = useState("");
    const [nom, setNom] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const get_detail_statut = async () => {
        try {
            const detail = await getDetailStatut(id);
            if (!detail) return;
            setExistedNom(detail.nom || "");
            setNom(detail.nom || "");
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        get_detail_statut();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const enregistrer_update = async()=>{
        try{
            const nouveauNom = nom === "" ? existedNom : nom;
            await updateStatut(id,nouveauNom)
        }catch(e){

        }
    }

    const enregistrer = async () => {
        setError("");
        setSubmitting(true);
        try {
            await enregistrer_update();
            navigate("/liste/statut");
        } catch (e) {
            setError(
                e?.response?.data?.error
                || e?.response?.data?.detail
                || "Erreur lors de la mise à jour du statut."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AdminForm
            title="Modifier le statut"
            error={error}
            onCancel={() => navigate("/liste/statut")}
            onSubmit={enregistrer}
            submitLabel="Mettre à jour"
            submitting={submitting}
        >
            <AdminField label="Nom">
                <input
                    type="text"
                    className="ad-form-input"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    placeholder={existedNom}
                />
            </AdminField>
        </AdminForm>
    );
}

export default StatutUpdate;
