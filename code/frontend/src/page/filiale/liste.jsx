import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Building2, List, LayoutGrid, ChevronLeft, ChevronRight } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import GenericTable from "../../components/GenericTable";
import usePaginatedData from "../../hooks/usePaginatedData";
import AnimatedNumber from "../../components/AnimatedNumber";
import SelectClair from "../component/SelectClair";
import { getListeFilialePage } from "../../fonction/filialeFonction";
import "../../css/events.css";

const NF = new Intl.NumberFormat("fr-FR");

const nomCourt = (path) => (path || "").replace(/^\//, "").split("/").pop() || "—";

function ListeFiliale() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [applique, setApplique] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [viewMode, setViewMode] = useState("grid");
    const [railOuvert, setRailOuvert] = useState(true);

    const filtres = useMemo(() => ({ recherche: applique || undefined }), [applique]);

    const { items: filiales, total, totalPages, loading, error } = usePaginatedData(
        getListeFilialePage,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        filtres
    );

    const colonnes = useMemo(() => [
        { header: "Filiale", render: (f) => <strong>{nomCourt(f.org_unit_path)}</strong> },
        { header: "Chemin", render: (f) => <span>{f.org_unit_path || "—"}</span> },
        {
            header: "Appareils",
            render: (f) => (
                <button type="button" className="ev-action" style={{ height: 26 }} onClick={() => navigate(`/filiale/${f.id}/devices`)}>
                    Voir devices
                </button>
            ),
        },
    ], [navigate]);

    return (
        <div className="ev">
            <section className="ev-band">
                <div className="ev-band-grid" style={{ gridTemplateColumns: "1fr" }}>
                    <div className="ev-band-cell ev-band-cell--center">
                        <span className="ev-band-label">Nombre de filiales, unités organisationnelles disponibles</span>
                        <span className="ev-band-value"><AnimatedNumber value={total || 0} /></span>
                    </div>
                </div>
            </section>

            <div className="ev-surface">
                <aside className={railOuvert ? "ev-rail" : "ev-rail is-collapsed"}>
                    <div className="ev-rail-head">
                        <span className="ev-rail-title">Filtres</span>
                        <button type="button" className="ev-rail-toggle" onClick={() => setRailOuvert((o) => !o)}>
                            { railOuvert ? <ChevronLeft size={15} /> : <ChevronRight size={15} /> }
                        </button>
                    </div>

                    {railOuvert ? (
                        <div className="ev-rail-body">
                            <div className="ev-field">
                                <span className="ev-label ev-label--ico"><Search size={11} /> Recherche</span>
                                <input
                                    className="ev-input"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="rechercher par nom de filiale"
                                />
                            </div>

                            <div className="ev-actions">
                                <button type="button" className="ev-btn ev-btn--primary" onClick={() => { setApplique(search.trim()); setPage(1); }}>
                                    Filtrer
                                </button>
                                <button type="button" className="ev-btn ev-btn--ghost" onClick={() => { setSearch(""); setApplique(""); setPage(1); }}>
                                    Réinitialiser
                                </button>
                            </div>
                        </div>
                    ) : null}
                </aside>

                <div className="ev-main">
                    <div className="ev-toolbar">
                        <span className="ev-label">{NF.format(total || 0)} filiale(s)</span>
                        <div className="ev-toolbar-right">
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
                            <div className="ev-seg">
                                <button type="button" className={viewMode === "table" ? "ev-seg-btn is-active" : "ev-seg-btn"} onClick={() => setViewMode("table")}><List size={13} /></button>
                                <button type="button" className={viewMode === "grid" ? "ev-seg-btn is-active" : "ev-seg-btn"} onClick={() => setViewMode("grid")}><LayoutGrid size={13} /></button>
                            </div>
                        </div>
                    </div>

                    {error ? (
                        <EmptyState icon={Building2} title="Impossible de charger les filiales." />
                    ) : viewMode === "table" ? (
                        <GenericTable columns={colonnes} data={filiales} />
                    ) : (
                        <div className="ev-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
                            {filiales.map((f) => (
                                <article className="ev-card" key={f.id} style={{ minHeight: 132, justifyContent: "space-between" }}>
                                    <span className="ev-card-title" style={{ fontSize: 18, letterSpacing: "-0.01em" }}>
                                        {nomCourt(f.org_unit_path)}
                                    </span>
                                    <button type="button" className="ev-action" onClick={() => navigate(`/filiale/${f.id}/devices`)}>
                                        Voir devices →
                                    </button>
                                </article>
                            ))}
                        </div>
                    )}

                    {!loading && total === 0 ? (
                        <EmptyState icon={Building2} title="Aucune filiale trouvée" subtitle="Aucun résultat pour cette recherche." />
                    ) : null}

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

export default ListeFiliale;
