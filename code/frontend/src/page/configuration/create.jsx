import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminForm, { AdminField } from "../component/AdminForm";
import SelectClair from "../component/SelectClair";
import {createConfiguration,getListeCategorieConfiguration,getListeTypeConfiguration,
} from "../../fonction/configurationFonction";
import "../../css/admin.css";

function ConfigurationCreate() {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [types, setTypes] = useState([]);
    const [idCategorie, setIdCategorie] = useState("");
    const [idType, setIdType] = useState("");
    const [valeur, setValeur] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const chargerCategories = async () => {
        try {
            const data = await getListeCategorieConfiguration();
            setCategories(Array.isArray(data) ? data : []);
        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        chargerCategories();
    }, []);

    const changerCategorie = async (value) => {
        setIdCategorie(value);
        setIdType("");
        if (!value) {
            setTypes([]);
            return;
        }
        const data = await getListeTypeConfiguration(value);
        setTypes(Array.isArray(data) ? data : []);
    };

    const creerConfiguration = async () => {
        setError("");
        setSubmitting(true);
        try {
            await createConfiguration(idType ? Number(idType) : null, valeur);
            navigate("/liste/configuration");
        } catch (e) {
            setError(
                e?.response?.data?.error
                || e?.response?.data?.detail
                || "Erreur lors de la création de la configuration."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AdminForm
            title="Créer une configuration"
            error={error}
            onCancel={() => navigate("/liste/configuration")}
            onSubmit={creerConfiguration}
            submitLabel="Créer"
            submitting={submitting}
        >
            <AdminField label="Catégorie">
                <SelectClair
                    value={idCategorie}
                    options={categories.map((item) => ({
                        value: String(item.id),
                        label: item.categorie,
                    }))}
                    onChange={changerCategorie}
                    placeholder="Choisir une catégorie"
                />
            </AdminField>

            <AdminField label="Type">
                <SelectClair
                    value={idType}
                    options={types.map((item) => ({
                        value: String(item.id),
                        label: item.type,
                    }))}
                    onChange={setIdType}
                    placeholder={idCategorie ? "Choisir un type" : "Choisissez d’abord une catégorie"}
                    disabled={!idCategorie}
                />
            </AdminField>

            <AdminField label="Valeur">
                <input
                    type="text"
                    className="ad-form-input"
                    value={valeur}
                    onChange={(e) => setValeur(e.target.value)}
                    placeholder="Entrer la valeur"
                />
            </AdminField>
        </AdminForm>
    );
}

export default ConfigurationCreate;
