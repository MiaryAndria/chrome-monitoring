import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminForm, { AdminField } from "../component/AdminForm";
import SelectClair from "../component/SelectClair";
import {getDetailSeuil,updateLimiteTypeSeuil,updateSeuil,} from "../../fonction/seuilFonction";
import "../../css/admin.css";

function SeuilUpdate() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [existedCle, setExistedCle] = useState("");
    const [existedIdType, setExistedIdType] = useState("");
    const [existedValeur, setExistedValeur] = useState("");
    const [valeur, setValeur] = useState("");
    const [sens, setSens] = useState("");
    const [limite, setLimite] = useState(null);
    const [limiteInput, setLimiteInput] = useState("");
    const [unite, setUnite] = useState("%");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const get_detail_seuil = async () => {
        try {
            const detail = await getDetailSeuil(id);
            if (!detail) return;
            setExistedCle(detail.cle || "");
            setExistedIdType(detail.id_type);
            setExistedValeur(detail.valeur ?? "");
            setValeur(detail.valeur == null ? "" : String(detail.valeur));
            setSens(detail.sens || ">");
            setLimite(detail.limite ?? null);
            setLimiteInput(detail.limite == null ? "" : String(detail.limite));
            setUnite(detail.unite || "%");
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        get_detail_seuil();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const enregistrer = async () => {
        setError("");
        setSubmitting(true);
        const nouvelleValeur = valeur === "" ? existedValeur : valeur;
        try {
            const limiteValeur = limiteInput === "" ? null : Number(limiteInput);
            const res = await updateLimiteTypeSeuil(existedIdType, limiteValeur);
            const data = res?.data || {};
            setLimite(data.limite ?? null);
            setLimiteInput(data.limite == null ? "" : String(data.limite));
            await updateSeuil(id, existedIdType, nouvelleValeur, sens || undefined);
            navigate("/liste/seuil");
        } catch (e) {
            setError(
                e?.response?.data?.error
                || e?.response?.data?.detail
                || "Erreur lors de la mise à jour du seuil."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AdminForm
            title="Modifier le seuil"
            error={error}
            onCancel={() => navigate("/liste/seuil")}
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

            <AdminField
                label={`Valeur${unite === "%" ? " (%)" : " (entier)"}`}
                hint={`Unité : ${unite === "%" ? "pourcentage (%)" : "valeur entière (int)"}${limite !== null && limite !== undefined ? ` — limite max actuelle : ${limite}${unite === "%" ? " %" : ""}` : " — aucune limite définie"}`}
            >
                <input
                    type="number"
                    className="ad-form-input"
                    value={valeur}
                    onChange={(e) => setValeur(e.target.value)}
                    placeholder={String(existedValeur ?? "")}
                    min={0}
                    max={limite ?? undefined}
                    step={1}
                />
            </AdminField>

            <AdminField label="Sens de comparaison">
                <SelectClair
                    value={sens}
                    options={[
                        { value: ">", label: "Supérieur au seuil (>)" },
                        { value: "<", label: "Inférieur au seuil (<)" },
                    ]}
                    onChange={setSens}
                    placeholder="Choisir le sens"
                />
            </AdminField>

            <AdminField
                label={`Limite du type${unite === "%" ? " (%)" : " (entier)"}`}
                hint="La limite doit être supérieure ou égale à la valeur du seuil."
            >
                <input
                    type="number"
                    className="ad-form-input"
                    value={limiteInput}
                    onChange={(e) => setLimiteInput(e.target.value)}
                    placeholder={limite == null ? "Aucune limite" : String(limite)}
                    min={0}
                    step={1}
                />
            </AdminField>
        </AdminForm>
    );
}

export default SeuilUpdate;
