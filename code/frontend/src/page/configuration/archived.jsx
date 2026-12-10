import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Archive, ArrowLeft, RotateCcw, Trash2, X } from "lucide-react";
import AdminList from "../component/AdminList";
import usePaginatedData from "../../hooks/usePaginatedData";
import {getListeArchiverPage,restaurerConfiguration,supprimerConfiguration,} from "../../fonction/configurationFonction";
import { formatDate } from "../../fonction/utils/util";
import "../../css/events.css";
import "../../css/admin.css";

function ArchivedConfiguration() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [refresh, setRefresh] = useState(0);
    const [restoreMode, setRestoreMode] = useState(false);
    const [deleteMode, setDeleteMode] = useState(false);
    const [selected, setSelected] = useState([]);
    const [error, setError] = useState("");

    const filtres = useMemo(() => ({ refresh }), [refresh]);

    const { items: configurations, total, totalPages, loading, error: fetchError } = usePaginatedData(
        getListeArchiverPage,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        filtres
    );

    const erreur = error
        || (fetchError
            ? (fetchError?.response?.data?.error || fetchError?.response?.data?.detail || "Impossible de charger les configurations archivées.")
            : "");

    const annuler = () => {
        setRestoreMode(false);
        setDeleteMode(false);
        setSelected([]);
    };

    const toggleRestore = () => {
        setRestoreMode((mode) => !mode);
        setDeleteMode(false);
        setSelected([]);
    };

    const toggleDelete = () => {
        setDeleteMode((mode) => !mode);
        setRestoreMode(false);
        setSelected([]);
    };

    const restaurer = async () => {
        if (!selected.length) return;
        setError("");
        try {
            for (const id of selected) {
                await restaurerConfiguration(id);
            }
            setSelected([]);
            setRestoreMode(false);
            setRefresh((value) => value + 1);
        } catch (e) {
            console.error(e);
            setError(e?.response?.data?.error || "Impossible de restaurer les configurations.");
        }
    };

    const supprimer = async () => {
        if (!selected.length) return;
        if (!window.confirm("Supprimer définitivement les configurations sélectionnées ?")) return;
        setError("");
        try {
            for (const id of selected) {
                await supprimerConfiguration(id);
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
        { header: "Catégorie", render: (config) => <span>{config.categorie || "—"}</span> },
        { header: "Type", render: (config) => <strong className="ad-mono">{config.cle || "—"}</strong> },
        { header: "Valeur", render: (config) => <span className="ad-mono">{config.valeur ?? "—"}</span> },
        {
            header: "Date",
            render: (config) => <span className="ad-date">{formatDate(config.date) || "—"}</span>,
        },
    ];

    const actions = (
        <>
            <button
                type="button"
                className="ev-btn ev-btn--ghost"
                onClick={() => navigate("/liste/configuration")}
            >
                <ArrowLeft size={13} /> Liste
            </button>
            {restoreMode ? (
                <>
                    <button
                        type="button"
                        className="ev-btn ad-btn-success"
                        onClick={restaurer}
                        disabled={!selected.length}
                    >
                        <RotateCcw size={13} /> Restaurer {selected.length}
                    </button>
                    <button type="button" className="ev-btn ev-btn--ghost" onClick={annuler}>
                        <X size={13} /> Annuler
                    </button>
                </>
            ) : (
                <button type="button" className="ev-btn ad-btn-success" onClick={toggleRestore}>
                    <RotateCcw size={13} /> Restaurer
                </button>
            )}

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
                { label: "Configurations archivées", value: total || 0 },
            ]}
            centerBand
            actions={actions}
            countLabel={`${total || 0} configuration(s) archivée(s)`}
            items={configurations}
            columns={columns}
            selectable={restoreMode || deleteMode}
            selected={selected}
            onToggleSelect={handleSelect}
            loading={loading}
            error={erreur}
            emptyTitle="Aucune configuration archivée"
            emptySubtitle="Les configurations supprimées apparaîtront ici."
            emptyIcon={Archive}
            page={page}
            totalPages={totalPages}
            pageSize={pageSize}
            showAll={showAll}
            onPageChange={setPage}
            onPageSizeChange={changerTaille}
        />
    );
}

export default ArchivedConfiguration;
