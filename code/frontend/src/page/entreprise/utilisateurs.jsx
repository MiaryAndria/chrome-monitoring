import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Users, Search, Building2, X, List, LayoutGrid, ChevronRight, Laptop, ChevronLeft } from "lucide-react";
import GenericTable from "../../components/GenericTable";
import EmptyState from "../../components/EmptyState";
import Skeleton from "../../components/Skeleton";
import AnimatedNumber from "../../components/AnimatedNumber";
import SelectClair from "../component/SelectClair";
import FilialeDropdown from "../component/FilialeDropdown";
import usePaginatedData from "../../hooks/usePaginatedData";
import { getListeFiliale } from "../../fonction/filialeFonction";
import {getUtilisateursRecentPage,getUtilisateurRecentDevices,} from "../../fonction/utilisateurFonction";
import { formatDateTime } from "../../fonction/utils/util";
import "../../css/events.css";
import "../../css/utilisateurs.css";

const filialeCourte = (path) => (path || "").split("/").pop() || path;

function ListeUtilisateursEntreprise() {
    const navigate = useNavigate();
    const [listeFiliales, setListeFiliales] = useState([]);
    const [search, setSearch] = useState("");
    const [filiale, setFiliale] = useState("");
    const [applique, setApplique] = useState({ recherche: "", filiale: "" });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [viewMode, setViewMode] = useState("grid");
    const [railOuvert, setRailOuvert] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [devicesByUser, setDevicesByUser] = useState({});
    const [loadingDevices, setLoadingDevices] = useState(false);

    const closeBtnRef = useRef(null);

    const filtres = {
        recherche: applique.recherche || undefined,
        filiale: applique.filiale || undefined,
    };

    const { items: utilisateurs, total, totalPages, loading, error } = usePaginatedData(
        getUtilisateursRecentPage,
        showAll ? 1 : currentPage,
        showAll ? 10000 : pageSize,
        filtres
    );

    const chargerFiliales = async () => {
        try {
            const data = await getListeFiliale();
            setListeFiliales(data || []);
        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        chargerFiliales();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!selectedUser) return;
        closeBtnRef.current?.focus();

        const onKey = (e) => {
            if (e.key === "Escape") setSelectedUser(null);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [selectedUser]);

    const appliquerFiltres = () => {
        setApplique({ recherche: search.trim(), filiale });
        setCurrentPage(1);
    };

    const reinitialiserFiltres = () => {
        setSearch("");
        setFiliale("");
        setApplique({ recherche: "", filiale: "" });
        setCurrentPage(1);
    };

    const ouvrirDevices = async (utilisateur) => {
        setSelectedUser(utilisateur);
        if (devicesByUser[utilisateur.id]) return;

        setLoadingDevices(true);
        try {
            const response = await getUtilisateurRecentDevices(utilisateur.id);
            const devices = response;
            setDevicesByUser((precedent) => ({ ...precedent, [utilisateur.id]: devices }));
        } finally {
            setLoadingDevices(false);
        }
    };

    const filtresActifs = applique.recherche !== "" || applique.filiale !== "";

    const colonnes = [
        {
            header: "Utilisateur",
            render: (u) => <strong>{u.email}</strong>,
        },
        {
            header: "Filiale(s)",
            render: (u) => (
                <span>{(u.filiales || []).map(filialeCourte).join(" · ") || "—"}</span>
            ),
        },
        {
            header: "Appareils",
            render: (u) => <span className="sfi-mono">{u.nb_devices ?? 0}</span>,
        },
        {
            header: "Dernière activité",
            render: (u) => (
                <span className="sfi-mono">{formatDateTime(u.derniere_observation)}</span>
            ),
        },
        {
            header: "",
            className: "text-right",
            render: (u) => (
                <button
                    type="button"
                    className="ev-action"
                    style={{ height: 28 }}
                    onClick={() => ouvrirDevices(u)}
                >
                    <Laptop size={12} /> Voir appareils
                </button>
            ),
        },
    ];

    const devicesSelectionnes = selectedUser
        ? devicesByUser[selectedUser.id] || []
        : [];

    return (
        <div className="ev ur">
            <section className="ev-band">
                <div className="ev-band-grid" style={{ gridTemplateColumns: "1fr" }}>
                    <div className="ev-band-cell ev-band-cell--center ur-band-cell">
                        <span className="ev-band-label">
                            Nombre d’utilisateurs récents disponibles dans ce parc ainsi que leur appareil
                        </span>
                        <span className="ev-band-value">
                            <AnimatedNumber value={total || 0} />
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
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                            appliquerFiltres();
                                        }
                                    }}
                                    placeholder="rechercher par adresse email utilisateur récent"
                                />
                            </div>

                            <div className="ur-filter-title">Filtre</div>

                            <div className="ev-field">
                                <span className="ev-label ev-label--ico">
                                    <Building2 size={11} /> Filiale
                                </span>
                                <FilialeDropdown
                                    listeFiliales={listeFiliales}
                                    filiale={filiale}
                                    setFiliale={setFiliale}
                                />
                            </div>

                            <div className="ev-actions">
                                <button
                                    type="button"
                                    className="ev-btn ev-btn--primary"
                                    onClick={appliquerFiltres}
                                >
                                    Filtrer
                                </button>
                                <button
                                    type="button"
                                    className="ev-btn ev-btn--ghost"
                                    onClick={reinitialiserFiltres}
                                >
                                    Réinitialiser filtre
                                </button>
                            </div>
                        </div>
                    ) : null}
                </aside>

                <div className="ev-main">
                    <div className="ev-toolbar">
                        <span className="ev-label">{total} UTILISATEUR(S)</span>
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
                                        } else {
                                            setShowAll(false);
                                            setPageSize(Number(valeur));
                                        }
                                        setCurrentPage(1);
                                    }}
                                />
                            </div>
                        </label>

                        <div className="ev-toolbar-right">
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

                    {loading && utilisateurs.length === 0 ? (
                        <div className="ev-grid ur-grid" aria-hidden="true">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <div key={index} className="ev-card ur-card ur-skeleton-card">
                                    <div className="ur-card-head">
                                        <Skeleton className="h-3.5 w-3/4 ur-skeleton" />
                                        <Skeleton className="h-3 w-1/3 ur-skeleton" />
                                        <Skeleton className="h-3 w-1/2 ur-skeleton" />
                                    </div>
                                    <div className="ur-card-foot">
                                        <Skeleton className="h-7 w-28 ur-skeleton" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <EmptyState icon={Users} title="Impossible de charger les utilisateurs." />
                    ) : total === 0 ? (
                        <EmptyState
                            icon={Users}
                            title="Aucun utilisateur trouvé"
                            subtitle={
                                filtresActifs
                                    ? "Modifiez vos filtres pour élargir la recherche."
                                    : "Aucune donnée enregistrée pour le moment."
                            }
                        />
                    ) : viewMode === "table" ? (
                        <div className="ur-table-wrap">
                            <GenericTable columns={colonnes} data={utilisateurs} />
                        </div>
                    ) : (
                        <div className="ev-grid ur-grid">
                            {utilisateurs.map((u) => {
                                const nbDevices = Number(u.nb_devices) || 0;
                                return (
                                    <article key={u.id} className="ev-card ur-card">
                                        <div className="ur-card-head">
                                            <p className="ur-card-email" title={u.email}>
                                                {u.email}
                                            </p>
                                            <p className="ur-card-filiale">
                                                {(u.filiales || []).map(filialeCourte).join(" · ") || "—"}
                                            </p>
                                            <p className="ur-card-count">
                                                <strong>{nbDevices}</strong>{" "}
                                                appareil{nbDevices > 1 ? "s" : ""}
                                            </p>
                                        </div>
                                        <div className="ur-card-foot">
                                            <button
                                                type="button"
                                                className="ev-action ur-card-action"
                                                onClick={() => ouvrirDevices(u)}
                                            >
                                                Voir appareils
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    <div className="ev-foot">
                        <button
                            type="button"
                            className="ev-pill"
                            disabled={loading || currentPage <= 1}
                            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                        >
                            Précédent
                        </button>
                        <span>
                            {currentPage} / {totalPages || 1}
                        </span>
                        <button
                            type="button"
                            className="ev-pill"
                            disabled={loading || currentPage >= totalPages}
                            onClick={() => setCurrentPage((page) => page + 1)}
                        >
                            Suivant
                        </button>
                    </div>
                </div>
            </div>

            {selectedUser &&
                createPortal(
                    <div
                        className="ur-modal-overlay"
                        onClick={() => setSelectedUser(null)}
                    >
                        <div
                            className="ur-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="ur-modal-title"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="ur-modal-head">
                                <div className="ur-modal-head-text">
                                    <h2 className="ur-modal-title" id="ur-modal-title">
                                        Liste des devices que l’utilisateur a utilisé récemment
                                    </h2>
                                    <p className="ur-modal-email" title={selectedUser.email}>
                                        {selectedUser.email}
                                    </p>
                                </div>
                                <button
                                    ref={closeBtnRef}
                                    type="button"
                                    className="ur-modal-close"
                                    onClick={() => setSelectedUser(null)}
                                    aria-label="Fermer"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="ur-modal-body">
                                {loadingDevices && devicesSelectionnes.length === 0 ? (
                                    <div className="ur-modal-loading" aria-hidden="true">
                                        {Array.from({ length: 3 }).map((_, index) => (
                                            <div
                                                key={index}
                                                className="ur-device ur-device--skeleton"
                                            >
                                                <Skeleton className="h-3.5 w-2/3 ur-skeleton" />
                                                <Skeleton className="h-3 w-1/2 ur-skeleton" />
                                            </div>
                                        ))}
                                    </div>
                                ) : devicesSelectionnes.length === 0 ? (
                                    <p className="ur-modal-empty">
                                        Aucun appareil récent pour cet utilisateur.
                                    </p>
                                ) : (
                                    devicesSelectionnes.map((device) => (
                                        <button
                                            key={device.id}
                                            type="button"
                                            className="ur-device"
                                            onClick={() => {
                                                setSelectedUser(null);
                                                navigate(`/device/${device.id_device ?? device.id}`);
                                            }}
                                        >
                                            <span className="ur-device-text">
                                                <span className="ur-device-model">
                                                    {device.modele ||
                                                        device.device_id ||
                                                        `Appareil #${device.id}`}
                                                </span>
                                                <span className="ur-device-serial">
                                                    {device.serial_number || device.device_id || "—"}
                                                </span>
                                            </span>
                                            <ChevronRight className="ur-device-arrow" size={15} />
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </div>
    );
}

export default ListeUtilisateursEntreprise;
