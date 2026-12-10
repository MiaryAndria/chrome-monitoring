import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, Tags } from "lucide-react";
import AdminList from "../component/AdminList";
import usePaginatedData from "../../hooks/usePaginatedData";
import { getListeStatutPage } from "../../fonction/statutFonction";
import "../../css/events.css";
import "../../css/admin.css";

function StatutListe() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);

    const { items: statuts, total, totalPages, loading, error } = usePaginatedData(
        getListeStatutPage,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        {}
    );

    const erreur = error
        ? (error?.response?.data?.error || error?.response?.data?.detail || "Impossible de charger les statuts.")
        : "";

    const columns = [
        {
            header: "ID",
            render: (statut) => <span className="ad-mono">{statut.id}</span>,
        },
        {
            header: "Nom",
            render: (statut) => <strong>{statut.nom || "—"}</strong>,
        },
        {
            header: "",
            className: "ad-actions-cell",
            render: (statut) => (
                <div className="ad-actions">
                    <button
                        type="button"
                        className="ev-action"
                        onClick={() => navigate(`/update/statut/${statut.id}`)}
                    >
                        <Pencil size={12} /> Modifier
                    </button>
                </div>
            ),
        },
    ];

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
                { label: "Statuts", value: total || 0 },
            ]}
            countLabel={`${total || 0} statut(s)`}
            items={statuts}
            columns={columns}
            loading={loading}
            error={erreur}
            emptyTitle="Aucun statut trouvé"
            emptySubtitle="Aucun libellé de statut n’est disponible."
            emptyIcon={Tags}
            page={page}
            totalPages={totalPages}
            pageSize={pageSize}
            showAll={showAll}
            onPageChange={setPage}
            onPageSizeChange={changerTaille}
        />
    );
}

export default StatutListe;
