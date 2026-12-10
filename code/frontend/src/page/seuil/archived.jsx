import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Archive, ArrowLeft, RotateCcw, Trash2, X } from "lucide-react";
import AdminList from "../component/AdminList";
import usePaginatedData from "../../hooks/usePaginatedData";
import {getListeArchiverPage,restaurerSeuil,supprimerSeuil,} from "../../fonction/seuilFonction";
import { formatDate } from "../../fonction/utils/util";
import "../../css/events.css";
import "../../css/admin.css";

function ArchivedSeuil() {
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

    const { items: seuils, total, totalPages, loading, error: fetchError } = usePaginatedData(
        getListeArchiverPage,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        filtres
    );

    const erreur = error
        || (fetchError
            ? (fetchError?.response?.data?.error || fetchError?.response?.data?.detail || "Impossible de charger les seuils archivés.")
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
                await restaurerSeuil(id);
            }
            setSelected([]);
            setRestoreMode(false);
            setRefresh((value) => value + 1);
        } catch (e) {
            console.error(e);
            setError(e?.response?.data?.error || "Impossible de restaurer les seuils.");
        }
    };

    const supprimer = async () => {
        if (!selected.length) return;
        if (!window.confirm("Supprimer définitivement les seuils sélectionnés ?")) return;
        setError("");
        try {
            for (const id of selected) {
                await supprimerSeuil(id);
            }
            setSelected([]);
            setDeleteMode(false);
            setRefresh((value) => value + 1);
        } catch (e) {
            console.error(e);
            setError(e?.response?.data?.error || "Impossible de supprimer les seuils.");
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
        { header: "Catégorie", render: (seuil) => <span>{seuil.categorie || "—"}</span> },
        { header: "Type", render: (seuil) => <strong className="ad-mono">{seuil.cle || "—"}</strong> },
        { header: "Valeur", render: (seuil) => <span className="ad-mono">{seuil.valeur ?? "—"}</span> },
        {
            header: "Date",
            render: (seuil) => <span className="ad-date">{formatDate(seuil.date) || "—"}</span>,
        },
    ];

    const actions = (
        <>
            <button
                type="button"
                className="ev-btn ev-btn--ghost"
                onClick={() => navigate("/liste/seuil")}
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
                { label: "Seuils archivés", value: total || 0 },
            ]}
            centerBand
            actions={actions}
            countLabel={`${total || 0} seuil(s) archivé(s)`}
            items={seuils}
            columns={columns}
            selectable={restoreMode || deleteMode}
            selected={selected}
            onToggleSelect={handleSelect}
            loading={loading}
            error={erreur}
            emptyTitle="Aucun seuil archivé"
            emptySubtitle="Les seuils supprimés apparaîtront ici."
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

export default ArchivedSeuil;
