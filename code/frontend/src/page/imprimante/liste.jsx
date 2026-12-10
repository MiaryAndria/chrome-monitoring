import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, LayoutGrid, List, Printer, Search, Tag, } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import GenericTable from "../../components/GenericTable";
import usePaginatedData from "../../hooks/usePaginatedData";
import AnimatedNumber from "../../components/AnimatedNumber";
import SelectClair from "../component/SelectClair";
import DateHeureFilter from "../component/DateHeureFilter";
import { getImprimantes, getVendors } from "../../fonction/imprimanteFonction";
import "../../css/events.css";
import "../../css/imprimante.css";

const NF = new Intl.NumberFormat("fr-FR");

function ListeImprimante() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [vendor, setVendor] = useState("");
    const [vendors, setVendors] = useState([]);
    const [dateDebut, setDateDebut] = useState("");
    const [heureDebut, setHeureDebut] = useState("00:00");
    const [dateFin, setDateFin] = useState("");
    const [heureFin, setHeureFin] = useState("23:59");
    const [applique, setApplique] = useState({});
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [viewMode, setViewMode] = useState("grid");
    const [railOuvert, setRailOuvert] = useState(true);

    const get_vendors = async () => {
        try {
            const data = await getVendors();
            setVendors(data);
        } catch (e) {
            console.error(e);
            setVendors([]);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        get_vendors();
    }, []);

    const filtres = useMemo(() => applique, [applique]);

    const { items: imprimantes, total, totalPages, loading, error } = usePaginatedData(
        getImprimantes,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        filtres
    );

    const erreur = error
        ? (error?.response?.data?.error || error?.response?.data?.detail || "Impossible de charger les imprimantes.")
        : "";

    const getVendorOptions = () => {
        const options = [{ value: "", label: "Tous les fabricants" }];
        for (const value of vendors) {
            options.push({ value, label: value });
        }
        return options;
    };

    const vendorOptions = useMemo(() => getVendorOptions(), [vendors]);

    const colonnes = useMemo(() => [
        {
            header: "Fabricant",
            render: (imp) => <strong>{imp.vendor || "—"}</strong>,
        },
        {
            header: "Modèle / Nom",
            render: (imp) => imp.nom || "—",
        },
        {
            header: "VID",
            render: (imp) => <span className="imp-mono">{imp.vid || "—"}</span>,
        },
        {
            header: "PID",
            render: (imp) => <span className="imp-mono">{imp.pid || "—"}</span>,
        },
    ], []);

    const appliquer = () => {
        const from = dateDebut ? `${dateDebut}T${heureDebut || "00:00"}:00` : undefined;
        const to = dateFin ? `${dateFin}T${heureFin || "23:59"}:59` : undefined;
        setApplique({
            recherche: search.trim() || undefined,
            vendor: vendor || undefined,
            datetime_from: from,
            datetime_to: to,
        });
        setPage(1);
    };

    const reinitialiser = () => {
        setSearch("");
        setVendor("");
        setDateDebut("");
        setHeureDebut("00:00");
        setDateFin("");
        setHeureFin("23:59");
        setApplique({});
        setPage(1);
    };

    return (
        <div className="ev">
            <section className="ev-band">
                <div className="ev-band-grid" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
                    <div className="ev-band-cell">
                        <span className="ev-band-label">Modèles d’imprimantes</span>
                        <span className="ev-band-value">
                            <AnimatedNumber value={total || 0} />
                        </span>
                    </div>
                    <div className="ev-band-cell">
                        <span className="ev-band-label">Fabricants détectés</span>
                        <span className="ev-band-value">
                            <AnimatedNumber value={vendors.length} />
                        </span>
                    </div>
                </div>
            </section>

            <div className="ev-surface">
                <aside className={railOuvert ? "ev-rail" : "ev-rail is-collapsed"}>
                    <div className="ev-rail-head">
                        <span className="ev-rail-title">Filtres</span>
                        <button
                            type="button"
                            className="ev-rail-toggle"
                            onClick={() => setRailOuvert((ouvert) => !ouvert)}
                            aria-label={railOuvert ? "Replier les filtres" : "Déplier les filtres"}
                        >
                            {railOuvert ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
                        </button>
                    </div>

                    {railOuvert ? (
                        <div className="ev-rail-body">
                            <div className="ev-field">
                                <span className="ev-label ev-label--ico">
                                    <Search size={11} /> Recherche
                                </span>
                                <input
                                    className="ev-input"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="fabricant, modèle, VID, PID"
                                />
                            </div>

                            <div className="ev-field">
                                <span className="ev-label ev-label--ico">
                                    <Tag size={11} /> Fabricant
                                </span>
                                <SelectClair
                                    value={vendor}
                                    options={vendorOptions}
                                    onChange={setVendor}
                                    placeholder="Tous les fabricants"
                                />
                            </div>

                            <div className="ev-datehide">
                                <DateHeureFilter
                                    dateDebut={dateDebut}
                                    heureDebut={heureDebut}
                                    dateFin={dateFin}
                                    heureFin={heureFin}
                                    setDateDebut={setDateDebut}
                                    setHeureDebut={setHeureDebut}
                                    setDateFin={setDateFin}
                                    setHeureFin={setHeureFin}
                                    onFilter={appliquer}
                                    onReset={reinitialiser}
                                />
                            </div>

                            {erreur ? <p className="ev-error">{erreur}</p> : null}

                            <div className="ev-actions">
                                <button type="button" className="ev-btn ev-btn--primary" onClick={appliquer}>
                                    Filtrer
                                </button>
                                <button type="button" className="ev-btn ev-btn--ghost" onClick={reinitialiser}>
                                    Réinitialiser
                                </button>
                            </div>
                        </div>
                    ) : null}
                </aside>

                <div className="ev-main">
                    <div className="ev-toolbar">
                        <span className="ev-label">{NF.format(total || 0)} modèle(s)</span>
                        <div className="ev-toolbar-right">
                            <label className="ev-pagesize">
                                Par page
                                <div className="ev-pagesize-dd">
                                    <SelectClair
                                        value={showAll ? "all" : pageSize}
                                        options={[
                                            { value: 5, label: "5" },
                                            { value: 10, label: "10" },
                                            { value: "all", label: "Tout" },
                                        ]}
                                        onChange={(valeur) => {
                                            if (valeur === "all") {
                                                setShowAll(true);
                                                setPage(1);
                                            } else {
                                                setShowAll(false);
                                                setPageSize(Number(valeur));
                                                setPage(1);
                                            }
                                        }}
                                    />
                                </div>
                            </label>
                            <div className="ev-seg">
                                <button
                                    type="button"
                                    className={viewMode === "table" ? "ev-seg-btn is-active" : "ev-seg-btn"}
                                    onClick={() => setViewMode("table")}
                                    aria-label="Vue tableau"
                                >
                                    <List size={13} />
                                </button>
                                <button
                                    type="button"
                                    className={viewMode === "grid" ? "ev-seg-btn is-active" : "ev-seg-btn"}
                                    onClick={() => setViewMode("grid")}
                                    aria-label="Vue grille"
                                >
                                    <LayoutGrid size={13} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {loading && imprimantes.length === 0 ? (
                        <p className="imp-loading">Chargement des imprimantes…</p>
                    ) : erreur ? (
                        <EmptyState icon={Printer} title="Impossible de charger les imprimantes." />
                    ) : viewMode === "table" ? (
                        <GenericTable
                            columns={colonnes}
                            data={imprimantes}
                            onRowClick={(imp) => navigate(`/imprimante/${imp.id}`)}
                        />
                    ) : (
                        <div className="ev-grid imp-grid">
                            {imprimantes.map((imp) => (
                                <button
                                    key={imp.id}
                                    type="button"
                                    className="ev-card imp-card"
                                    onClick={() => navigate(`/imprimante/${imp.id}`)}
                                >
                                    <span className="imp-card-top">
                                        <span className="imp-icon">
                                            <Printer size={15} />
                                        </span>
                                        <span className="imp-title">
                                            <strong className="imp-vendor">{imp.vendor || "Fabricant inconnu"}</strong>
                                            <span className="imp-name">{imp.nom || "Modèle inconnu"}</span>
                                        </span>
                                    </span>
                                    <span className="imp-ids">
                                        <span className="imp-id">
                                            <small>VID</small>
                                            <strong>{imp.vid || "—"}</strong>
                                        </span>
                                        <span className="imp-id">
                                            <small>PID</small>
                                            <strong>{imp.pid || "—"}</strong>
                                        </span>
                                    </span>
                                    <span className="ev-action imp-action">
                                        Voir détail <ChevronRight size={13} />
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}

                    {!loading && !erreur && total === 0 ? (
                        <EmptyState
                            icon={Printer}
                            title="Aucune imprimante trouvée"
                            subtitle="Modifiez la recherche ou les filtres."
                        />
                    ) : null}

                    <div className="ev-foot">
                        <button
                            type="button"
                            className="ev-pill"
                            disabled={page <= 1 || showAll}
                            onClick={() => setPage((valeur) => Math.max(1, valeur - 1))}
                        >
                            Précédent
                        </button>
                        <span>{page} / {totalPages || 1}</span>
                        <button
                            type="button"
                            className="ev-pill"
                            disabled={page >= totalPages || showAll}
                            onClick={() => setPage((valeur) => valeur + 1)}
                        >
                            Suivant
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ListeImprimante;
