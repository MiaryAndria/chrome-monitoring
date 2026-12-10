import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Eye, GitCompare } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import SelectClair from "../component/SelectClair";
import DateHeureFilter from "../component/DateHeureFilter";
import usePaginatedData from "../../hooks/usePaginatedData";
import { listeComparaisonPage } from "../../fonction/comparaisonFonction";
import { formatDate } from "../../fonction/utils/util";
import "../../css/events.css";
import "../../css/comparaison.css";
function Comparaison() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [railOuvert, setRailOuvert] = useState(true);
    const [dateDebut, setDateDebut] = useState("");
    const [heureDebut, setHeureDebut] = useState("00:00");
    const [dateFin, setDateFin] = useState("");
    const [heureFin, setHeureFin] = useState("23:59");
    const [datetimeDebut, setDatetimeDebut] = useState("");
    const [datetimeFin, setDatetimeFin] = useState("");

    const { items: liste, total, totalPages, loading, error } = usePaginatedData(
        listeComparaisonPage,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        { date_debut: datetimeDebut || undefined, date_fin: datetimeFin || undefined }
    );

    const erreur = error
        ? (error?.response?.data?.error || error?.response?.data?.detail || "Impossible de charger les comparaisons.")
        : "";

    const filtrer = () => {
        if (!dateDebut && !dateFin) {
            setDatetimeDebut("");
            setDatetimeFin("");
            setPage(1);
            return;
        }
        setDatetimeDebut(dateDebut ? `${dateDebut}T${heureDebut || "00:00"}:00` : "");
        setDatetimeFin(dateFin ? `${dateFin}T${heureFin || "23:59"}:59` : "");
        setPage(1);
    };

    const reinitialiser = () => {
        setDateDebut("");
        setHeureDebut("00:00");
        setDateFin("");
        setHeureFin("23:59");
        setDatetimeDebut("");
        setDatetimeFin("");
        setPage(1);
    };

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
        <div className="ev cmp-page">
            <section className="cmp-hero">
                <div className="cmp-hero-copy">
                    <h1>Bienvenue sur la page de comparaison</h1>
                    <p>
                        Vous pouvez comparer les différents équipements de votre parc
                        informatique ainsi que consulter les comparaisons déjà effectuées.
                    </p>
                </div>
                <div className="cmp-hero-actions">
                    <button
                        type="button"
                        className="cmp-hero-btn"
                        onClick={() => navigate("/comparaison/single")}
                    >
                        Comparaison Simple
                    </button>
                    <button
                        type="button"
                        className="cmp-hero-btn"
                        onClick={() => navigate("/comparaison/double")}
                    >
                        Comparaison Double
                    </button>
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
                                    onFilter={filtrer}
                                    onReset={reinitialiser}
                                />
                            </div>

                            {erreur ? <p className="ev-error">{erreur}</p> : null}

                            <div className="ev-actions">
                                <button type="button" className="ev-btn ev-btn--primary" onClick={filtrer}>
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
                    <div className="ev-toolbar cmp-toolbar">
                        <span className="ev-label">{total || 0} comparaison(s)</span>
                        <label className="ev-pagesize">
                            Par page
                            <div className="ev-pagesize-dd">
                                <SelectClair
                                    value={showAll ? "all" : pageSize}
                                    options={[
                                        { value: 10, label: "10" },
                                        { value: 5, label: "5" },
                                        { value: "all", label: "Voir tout" },
                                    ]}
                                    onChange={changerTaille}
                                />
                            </div>
                        </label>
                    </div>

                    {loading && liste.length === 0 ? (
                        <p className="cmp-loading">Chargement des comparaisons…</p>
                    ) : liste.length === 0 ? (
                        <EmptyState
                            icon={GitCompare}
                            title="Aucune comparaison enregistrée"
                            subtitle="Lancez une comparaison simple ou double depuis les boutons ci-dessus."
                        />
                    ) : (
                        <table className="cmp-table">
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Appareil A</th>
                                    <th>Appareil B</th>
                                    <th>Date</th>
                                    <th aria-label="Actions" />
                                </tr>
                            </thead>
                            <tbody>
                                {liste.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <span className="cmp-type">
                                                {item.id_type_comparaison === 1 ? "Simple" : "Double"}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="cmp-device">
                                                <strong>{item.device_a || "—"}</strong>
                                                <span>{item.version_a || "—"}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="cmp-device">
                                                <strong>{item.device_b || "—"}</strong>
                                                <span>{item.version_b || "—"}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="cmp-date">
                                                {formatDate(item.date_comparaison) || "—"}
                                            </span>
                                        </td>
                                        <td className="cmp-actions-cell">
                                            <button
                                                type="button"
                                                className="cmp-eye"
                                                onClick={() => navigate(`/comparaison/detail/${item.id}`)}
                                                aria-label="Voir la comparaison"
                                                title="Voir la comparaison"
                                            >
                                                <Eye size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    <div className="ev-foot">
                        <button
                            type="button"
                            className="ev-pill"
                            disabled={page <= 1 || showAll}
                            onClick={() => setPage((value) => Math.max(1, value - 1))}
                        >
                            Précédent
                        </button>
                        <span>{page} / {totalPages || 1}</span>
                        <button
                            type="button"
                            className="ev-pill"
                            disabled={page >= totalPages || showAll}
                            onClick={() => setPage((value) => value + 1)}
                        >
                            Suivant
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Comparaison;
