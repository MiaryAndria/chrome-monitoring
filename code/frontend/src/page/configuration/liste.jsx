import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Pencil,
    Plus,
    Search,
    Settings,
    Tag,
    Trash2,
    X,
} from "lucide-react";
import AdminList from "../component/AdminList";
import SelectClair from "../component/SelectClair";
import usePaginatedData from "../../hooks/usePaginatedData";
import {
    deleteConfiguration,
    getListeCategorieConfiguration,
    getListeConfigurationPage,
} from "../../fonction/configurationFonction";
import { formatDate } from "../../fonction/utils/util";
import "../../css/events.css";
import "../../css/admin.css";

function ConfigurationListe() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [categorie, setCategorie] = useState("");
    const [type, setType] = useState("");
    const [applique, setApplique] = useState({});
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [refresh, setRefresh] = useState(0);
    const [deleteMode, setDeleteMode] = useState(false);
    const [selected, setSelected] = useState([]);
    const [error, setError] = useState("");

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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filtres = useMemo(() => ({
        ...applique,
        refresh,
    }), [applique, refresh]);

    const { items: configurations, total, totalPages, loading, error: fetchError } = usePaginatedData(
        getListeConfigurationPage,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        filtres
    );

    const erreur = error
        || (fetchError
            ? (fetchError?.response?.data?.error || fetchError?.response?.data?.detail || "Impossible de charger les configurations.")
            : "");

    const getCategoryOptions = () => {
        const options = [{ value: "", label: "Toutes les catégories" }];
        for (const item of categories) {
            options.push({ value: item.categorie, label: item.categorie });
        }
        return options;
    };
    
    const categoryOptions = useMemo(() => getCategoryOptions(), [categories]);

    const appliquer = () => {
        setApplique({
            categorie: categorie || undefined,
            type: type.trim() || undefined,
        });
        setPage(1);
    };

    const reinitialiser = () => {
        setCategorie("");
        setType("");
        setApplique({});
        setPage(1);
    };

    const toggleDelete = () => {
        setDeleteMode((mode) => !mode);
        setSelected([]);
    };

    const annuler = () => {
        setDeleteMode(false);
        setSelected([]);
    };

    const supprimer = async () => {
        if (!selected.length) return;
        if (!window.confirm("Archiver les configurations sélectionnées ?")) return;
        setError("");
        try {
            for (const id of selected) {
                await deleteConfiguration(id);
            }
            setSelected([]);
            setDeleteMode(false);
            setRefresh((value) => value + 1);
        } catch (e) {
            console.error(e);
            setError(e?.response?.data?.error || "Impossible de supprimer les configurations.");
        }
    };

    const handleSelect = (id) => {
        setSelected((current) => (
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id]
        ));
    };

    const columns = [
        {
            header: "Catégorie",
            render: (config) => <span>{config.categorie || "—"}</span>,
        },
        {
            header: "Type",
            render: (config) => <strong className="ad-mono">{config.cle || "—"}</strong>,
        },
        {
            header: "Valeur",
            render: (config) => <span className="ad-mono">{config.valeur ?? "—"}</span>,
        },
        {
            header: "Date",
            render: (config) => (
                <span className="ad-date">{formatDate(config.date) || "—"}</span>
            ),
        },
        {
            header: "",
            className: "ad-actions-cell",
            render: (config) => (
                <div className="ad-actions">
                    <button
                        type="button"
                        className="ev-action"
                        onClick={() => navigate(`/update/configuration/${config.id}`)}
                    >
                        <Pencil size={12} /> Modifier
                    </button>
                </div>
            ),
        },
    ];

    const actions = (
        <>
            <button
                type="button"
                className="ev-btn ev-btn--primary"
                onClick={() => navigate("/creer/configuration")}
            >
                <Plus size={13} /> Créer configuration
            </button>
            {deleteMode ? (
                <>
                    <button
                        type="button"
                        className="ev-btn ad-btn-danger"
                        onClick={supprimer}
                        disabled={!selected.length}
                    >
                        <Trash2 size={13} /> Supprimer {selected.length}
                    </button>
                    <button type="button" className="ev-btn ev-btn--ghost" onClick={annuler}>
                        <X size={13} /> Annuler
                    </button>
                </>
            ) : (
                <button type="button" className="ev-btn ad-btn-danger" onClick={toggleDelete}>
                    <Trash2 size={13} /> Supprimer
                </button>
            )}
        </>
    );

    const filters = (
        <>
            <div className="ev-field">
                <span className="ev-label ev-label--ico"><Tag size={11} /> Catégorie</span>
                <SelectClair
                    value={categorie}
                    options={categoryOptions}
                    onChange={setCategorie}
                    placeholder="Toutes les catégories"
                />
            </div>
            <div className="ev-field">
                <span className="ev-label ev-label--ico"><Search size={11} /> Type de configuration</span>
                <input
                    className="ev-input"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    placeholder="Rechercher un type…"
                />
            </div>
            <div className="ev-actions">
                <button type="button" className="ev-btn ev-btn--primary" onClick={appliquer}>
                    Filtrer
                </button>
                <button type="button" className="ev-btn ev-btn--ghost" onClick={reinitialiser}>
                    Réinitialiser
                </button>
            </div>
        </>
    );

    const changerTaille = (size) => {
        if (size === "all") {
            setShowAll(true);
        } else {
            setShowAll(false);
            setPageSize(size);
        }
        setPage(1);
    };

    return (
        <AdminList
            bandCells={[
                { label: "Configurations", value: total || 0 },
                { label: "Catégories", value: categories.length },
            ]}
            filters={filters}
            actions={actions}
            countLabel={`${total || 0} configuration(s)`}
            items={configurations}
            columns={columns}
            selectable={deleteMode}
            selected={selected}
            onToggleSelect={handleSelect}
            loading={loading}
            error={erreur}
            emptyTitle="Aucune configuration trouvée"
            emptySubtitle="Modifiez les filtres ou créez une nouvelle configuration."
            emptyIcon={Settings}
            page={page}
            totalPages={totalPages}
            pageSize={pageSize}
            showAll={showAll}
            onPageChange={setPage}
            onPageSizeChange={changerTaille}
        />
    );
}

export default ConfigurationListe;
