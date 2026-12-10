import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminForm, { AdminField } from "../component/AdminForm";
import SelectClair from "../component/SelectClair";
import {createSeuil,getListeCategorieSeuil,getListeTypeSeuil,} from "../../fonction/seuilFonction";
import "../../css/admin.css";

function SeuilCreate() {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [types, setTypes] = useState([]);
    const [idCategorie, setIdCategorie] = useState("");
    const [idType, setIdType] = useState("");
    const [valeur, setValeur] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const typeSelectionne = types.find((type) => String(type.id) === String(idType));
    const limite = typeSelectionne?.limite;
    const unite = typeSelectionne?.unite || (limite === 100 || limite === null ? "%" : "int");
    const get_categorie_seuil = async () => {
        try {
            const response = await getListeCategorieSeuil();
            setCategories(response);
        } catch (e) {
            console.log(e);
            setCategories([]);
        }
    };

    const changerCategorie = async (value) => {
        setIdCategorie(value);
        setIdType("");
        if (!value) {
            setTypes([]);
            return;
        }
        const data = await getListeTypeSeuil(value);
        setTypes(data);
    };

    const enregistrerSeuil = async()=>{
        try{
            await createSeuil(idType ? Number(idType):null,valeur === "" ? null : Number(valeur))
        }catch(e){

        }
    };

    const creerSeuil = async () => {
        setError("");
        setSubmitting(true);
        try {
            await enregistrerSeuil();
            navigate("/liste/seuil");
        } catch (e) {
            setError(e?.response?.data?.error|| e?.response?.data?.detail
                || "Erreur lors de la création du seuil."
            );
        } finally {
            setSubmitting(false);
        }
    };

    useEffect(() => {
        get_categorie_seuil();
    }, []);

    return (
        <AdminForm
            title="Créer un seuil"
            error={error}
            onCancel={() => navigate("/liste/seuil")}
            onSubmit={creerSeuil}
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

            <AdminField
                label={`Valeur${typeSelectionne ? (unite === "%" ? " (%)" : " (entier)") : ""}`}
                hint={typeSelectionne
                    ? `Unité : ${unite === "%" ? "pourcentage (%)" : "valeur entière (int)"}${limite !== null && limite !== undefined ? ` — limite max : ${limite}${unite === "%" ? " %" : ""}` : " — aucune limite définie"}`
                    : undefined}
            >
                <input
                    type="number"
                    className="ad-form-input"
                    value={valeur}
                    onChange={(e) => setValeur(e.target.value)}
                    placeholder="Entrer la valeur"
                    min={0}
                    max={limite ?? undefined}
                    step={1}
                />
            </AdminField>
        </AdminForm>
    );
}

export default SeuilCreate;
