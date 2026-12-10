import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Archive, RotateCcw, Trash2 } from "lucide-react";
import GenericTable from "../../components/GenericTable";
import EmptyState from "../../components/EmptyState";
import AnimatedNumber from "../../components/AnimatedNumber";
import SelectClair from "../component/SelectClair";
import usePaginatedData from "../../hooks/usePaginatedData";
import { getListeArchiverPage, restaurerUtilisateur, supprimerUtilisateur } from "../../fonction/userFonction";
import "../../css/events.css";
import "../../css/admin.css";

const NF = new Intl.NumberFormat("fr-FR");

function ArchivedUtilisateur() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [refresh, setRefresh] = useState(0);
    const [error, setError] = useState("");

    const { items: users, total, totalPages, loading } = usePaginatedData(
        getListeArchiverPage,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        { refresh }
    );

    const restaurer = async (id) => {
        try {
            await restaurerUtilisateur(id);
            setRefresh((r) => r + 1);
        } catch (e) {
            setError(e.response?.data?.error || "Restauration impossible.");
        }
    };

    const supprimer = async (id) => {
        try {
            await supprimerUtilisateur(id);
            setRefresh((r) => r + 1);
        } catch (e) {
            setError(e.response?.data?.error || "Suppression impossible.");
        }
    };

    const colonnes = [
        { header: "Nom", render: (u) => <strong>{u.nom || "—"}</strong> },
        { header: "E-mail", render: (u) => <span>{u.email || "—"}</span> },
        { header: "Rôle", render: (u) => <span>{u.role || "—"}</span> },
        {
            header: "Archivé le",
            render: (u) => (u.date ? (
                <span>{new Date(u.date).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
            ) : "—"),
        },
        {
            header: "",
            render: (u) => (
                <div className="ad-actions">
                    <button type="button" className="ev-action" onClick={() => restaurer(u.id)}>
                        <RotateCcw size={12} /> Restaurer
                    </button>
                    <button type="button" className="ev-action ev-action--danger" onClick={() => supprimer(u.id)}>
                        <Trash2 size={12} /> Supprimer
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="ev">
            <section className="ev-band">
                <div className="ev-band-grid" style={{ gridTemplateColumns: "1fr" }}>
                    <div className="ev-band-cell ev-band-cell--center">
                        <span className="ev-band-label">Nombre d’utilisateurs archivés</span>
                        <span className="ev-band-value"><AnimatedNumber value={total || 0} /></span>
                    </div>
                </div>
            </section>

            <div className="ev-surface">
                <div className="ev-main">
                    <div className="ev-toolbar">
                        <span className="ev-label">{NF.format(total || 0)} ARCHIVÉ(S)</span>
                        <div className="ev-toolbar-right">
                            <button type="button" className="ev-pill" onClick={() => navigate("/liste/utilisateur")}>
                                <Archive size={13} /> Voir les actifs
                            </button>
                            <label className="ev-pagesize">
                                Par page
                                <div className="ev-pagesize-dd">
                                    <SelectClair
                                        value={showAll ? "all" : pageSize}
                                        options={[{ value: 5, label: "5" }, { value: 10, label: "10" }, { value: "all", label: "Tout" }]}
                                        onChange={(v) => {
                                            if (v === "all") setShowAll(true);
                                            else { setShowAll(false); setPageSize(Number(v)); }
                                            setPage(1);
                                        }}
                                    />
                                </div>
                            </label>
                        </div>
                    </div>

                    {error ? <p className="ev-error">{error}</p> : null}

                    {!loading && users.length === 0 ? (
                        <EmptyState icon={Archive} title="Aucun utilisateur archivé" subtitle="Aucun compte n’a été archivé." />
                    ) : (
                        <GenericTable columns={colonnes} data={users} />
                    )}

                    <div className="ev-foot">
                        <button type="button" className="ev-pill" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Précédent</button>
                        <span>{page} / {totalPages || 1}</span>
                        <button type="button" className="ev-pill" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Suivant</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ArchivedUtilisateur;
