import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useParams, useNavigate } from "react-router-dom";
import { Activity, Building2, Check, ChevronLeft, ChevronRight, Copy, LayoutGrid, Laptop, List, Search, User, Users, X } from "lucide-react";
import AnimatedNumber from "../../components/AnimatedNumber";
import EmptyState from "../../components/EmptyState";
import GenericTable from "../../components/GenericTable";
import Skeleton from "../../components/Skeleton";
import SelectClair from "../component/SelectClair";
import usePaginatedData from "../../hooks/usePaginatedData";
import { getListeStatut, getModeles } from "../../fonction/deviceFonction";
import { statutClasseParId } from "../../fonction/utils/util";
import {
    getDevicesByFiliale,
    getListeFiliale,
    getFilialeStats,
} from "../../fonction/filialeFonction";
import { copyToClipboard } from "../../fonction/utils/util";
import "../../css/events.css";
import "../../css/devices.css";

const NF = new Intl.NumberFormat("fr-FR");

const asArray = (data) => (Array.isArray(data) ? data : data?.value || []);

const statutClasse = (valeur) => {
    const statut = String(valeur || "UNKNOWN").toUpperCase();
    if (statut === "ACTIVE") return "is-active";
    if (statut === "DELINQUENT") return "is-warning";
    if (statut === "DISABLED" || statut === "DEPROVISIONED") return "is-neutral";
    return "is-neutral";
};

function ListeDeviceFiliale() {
    const { id_filiale } = useParams();
    const navigate = useNavigate();

    const [listeStatuts, setListeStatuts] = useState([]);

    // Libellé → id : permet de colorer les badges par id de statut.
    const idStatutParNom = new Map(
        (listeStatuts || []).map((s) => [String(s.nom || "").toUpperCase(), s.id])
    );
    const classeStatut = (status) => {
        const id = idStatutParNom.get(String(status || "").toUpperCase());
        // Repli sur la classe calculée à partir du libellé : appeler
        // `classeStatut` ici provoquait une récursion infinie (pile dépassée →
        // page blanche) dès qu'un statut n'avait pas d'id connu (1 à 4).
        return statutClasseParId(id) || statutClasse(status);
    };
    const [modeles, setModeles] = useState([]);
    const [filialeInfo, setFilialeInfo] = useState(null);
    const [filialeTotal, setFilialeTotal] = useState(0);
    const [activeCount, setActiveCount] = useState(0);

    const [search, setSearch] = useState("");
    const [utilisateurRecent, setUtilisateurRecent] = useState("");
    const [modele, setModele] = useState("");
    const [statut, setStatut] = useState("");
    const [applique, setApplique] = useState({
        search: "",
        utilisateurRecent: "",
        modele: "",
        statut: "",
    });

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [viewMode, setViewMode] = useState("grid");
    const [railOuvert, setRailOuvert] = useState(true);
    const [reloadKey, setReloadKey] = useState(0);
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [copiedSN, setCopiedSN] = useState(null);

    const fetchDevices = useCallback(
        (params) => getDevicesByFiliale(id_filiale, params),
        [id_filiale]
    );

    const filtresDevice = {
        statut: applique.statut || undefined,
        modele: applique.modele || undefined,
        recherche: applique.search || undefined,
        utilisateur_recent: applique.utilisateurRecent || undefined,
        reload: reloadKey,
    };

    const { items: devices, total, totalPages, loading, error } = usePaginatedData(
        fetchDevices,
        showAll ? 1 : currentPage,
        showAll ? 10000 : pageSize,
        filtresDevice
    );

    const chargerFilialeInfo = async () => {
        try {
            const filiales = await getListeFiliale();
            const courante = asArray(filiales).find(
                (f) => String(f.id) === String(id_filiale)
            );
            setFilialeInfo(courante || null);
        } catch (e) {
            console.log(e);
        }
    };

    const chargerFilialeStats = async () => {
        try {
            const stats = await getFilialeStats(id_filiale);
            setFilialeTotal(Number(stats?.total) || 0);
            setActiveCount(Number(stats?.actifs) || 0);
        } catch (e) {
            console.log(e);
        }
    };

    const chargerStatuts = async () => {
        try {
            const statuts = await getListeStatut();
            setListeStatuts(asArray(statuts));
        } catch (e) {
            console.log(e);
        }
    };

    const chargerModeles = async () => {
        try {
            const modelesData = await getModeles();
            setModeles(asArray(modelesData));
        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        chargerFilialeInfo();
        chargerFilialeStats();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id_filiale]);

    useEffect(() => {
        chargerStatuts();
        chargerModeles();
    }, []);

    useEffect(() => {
        if (!selectedDevice) return;
        const onKey = (e) => {
            if (e.key === "Escape") setSelectedDevice(null);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [selectedDevice]);

    const appliquerFiltres = () => {
        setApplique({
            search: search.trim(),
            utilisateurRecent: utilisateurRecent.trim(),
            modele,
            statut,
        });
        setReloadKey((key) => key + 1);
        setCurrentPage(1);
    };

    const reinitialiserFiltres = () => {
        setSearch("");
        setUtilisateurRecent("");
        setModele("");
        setStatut("");
        setApplique({
            search: "",
            utilisateurRecent: "",
            modele: "",
            statut: "",
        });
        setReloadKey((key) => key + 1);
        setCurrentPage(1);
    };

    const changerTaillePage = (valeur) => {
        if (valeur === "all") {
            setShowAll(true);
        } else {
            setShowAll(false);
            setPageSize(Number(valeur));
        }
        setCurrentPage(1);
    };

    const handleCopySN = async (serialNumber) => {
        if (!serialNumber) return;
        const ok = await copyToClipboard(serialNumber);
        if (!ok) return;
        setCopiedSN(serialNumber);
        setTimeout(() => setCopiedSN(null), 2000);
    };

    const statutOptions = [
        { value: "", label: "Tous les statuts" },
        ...listeStatuts.map((s) => ({ value: s.nom, label: s.nom })),
    ];

    const modeleOptions = [
        { value: "", label: "Tous les modèles" },
        ...modeles.map((m) => ({ value: m, label: m })),
    ];

    const filtresActifs = Boolean(
        applique.search ||
        applique.utilisateurRecent ||
        applique.modele ||
        applique.statut
    );

    const otherCount = Math.max(
        0,
        (Number(filialeTotal) || 0) - (Number(activeCount) || 0)
    );

    const cellules = [
        { label: "Total appareils", valeur: Number(filialeTotal) || 0 },
        { label: "Appareils actifs", valeur: Number(activeCount) || 0 },
        { label: "Autres états", valeur: otherCount },
    ];

    const nomFiliale = filialeInfo?.org_unit_path
        ? filialeInfo.org_unit_path.split("/").pop() || filialeInfo.org_unit_path
        : `Filiale #${id_filiale}`;

    const deviceColumns = [
        {
            header: "Modèle",
            render: (d) => <strong>{d.modele || "—"}</strong>,
        },
        {
            header: "N° série",
            render: (d) => <span className="sfi-mono">{d.serial_number || "—"}</span>,
        },
        {
            header: "Statut",
            render: (d) => {
                const status = d.status || d.nom_statut || "UNKNOWN";
                return (
                    <span className={`dv-status ${classeStatut(status)}`}>{status}</span>
                );
            },
        },
        {
            header: "Adresse IP",
            render: (d) => <span className="sfi-mono">{d.ip_adress || "N/A"}</span>,
        },
        {
            header: "OS",
            render: (d) => d.chromeos_version || "—",
        },
        {
            header: "Filiale",
            render: (d) => d.filiale || "—",
        },
        {
            header: "Utilisateur",
            render: (d) => (
                <span title={d.utilisateur_email || ""}>
                    {d.utilisateur_email || "Non renseigné"}
                </span>
            ),
        },
        {
            header: "",
            className: "text-right dv-table-action",
            render: (d) => (
                <button
                    type="button"
                    className="ev-action"
                    style={{ height: 28 }}
                    onClick={() => navigate(`/device/${d.id || d.id_device}`)}
                >
                    Voir détail
                </button>
            ),
        },
    ];

    return (
        <div className="ev dv dv-filiale">
            <section className="ev-band">
                <div className="dv-crumb">
                    <button
                        type="button"
                        className="dv-crumb-back"
                        onClick={() => navigate("/filiale")}
                    >
                        <ChevronLeft size={14} /> Filiales
                    </button>
                    <span className="dv-crumb-sep">/</span>
                    <span
                        className="dv-crumb-current"
                        title={filialeInfo?.org_unit_path || ""}
                    >
                        <Building2 size={13} />
                        <span>{nomFiliale}</span>
                    </span>
                </div>

                <div className="ev-band-grid dv-band-grid">
                    {cellules.map((cellule) => (
                        <div key={cellule.label} className="ev-band-cell dv-band-cell">
                            <span className="ev-band-label">{cellule.label}</span>
                            <span className="ev-band-value">
                                <AnimatedNumber value={cellule.valeur} />
                            </span>
                        </div>
                    ))}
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
                                    <Search size={11} /> N° de série
                                </span>
                                <input
                                    className="ev-input"
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="rechercher un numéro de série"
                                />
                            </div>

                            <div className="ev-field">
                                <span className="ev-label ev-label--ico">
                                    <User size={11} /> E-mail utilisateur
                                </span>
                                <input
                                    className="ev-input"
                                    type="text"
                                    value={utilisateurRecent}
                                    onChange={(e) => setUtilisateurRecent(e.target.value)}
                                    placeholder="utilisateur@exemple.com"
                                />
                            </div>

                            <div className="ev-field">
                                <span className="ev-label ev-label--ico">
                                    <Laptop size={11} /> Modèle
                                </span>
                                <SelectClair
                                    value={modele}
                                    options={modeleOptions}
                                    onChange={setModele}
                                    placeholder="Tous les modèles"
                                />
                            </div>

                            <div className="ev-field">
                                <span className="ev-label ev-label--ico">
                                    <Activity size={11} /> Statut
                                </span>
                                <SelectClair
                                    value={statut}
                                    options={statutOptions}
                                    onChange={setStatut}
                                    placeholder="Tous les statuts"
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
                                    Réinitialiser
                                </button>
                            </div>
                        </div>
                    ) : null}
                </aside>

                <div className="ev-main">
                    <div className="ev-toolbar">
                        <span className="ev-label">{NF.format(total || 0)} APPAREIL(S)</span>
                        <div className="ev-toolbar-right">
                            <div className="ev-seg">
                                <button
                                    type="button"
                                    className={viewMode === "table" ? "ev-seg-btn is-active" : "ev-seg-btn"}
                                    onClick={() => setViewMode("table")}
                                    aria-label="Vue liste"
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
                                        onChange={changerTaillePage}
                                    />
                                </div>
                            </label>
                        </div>
                    </div>

                    {loading && devices.length === 0 ? (
                        <div className="ev-grid dv-grid" aria-hidden="true">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="ev-card dv-card dv-card--skeleton"
                                >
                                    <div className="dv-card-top">
                                        <Skeleton className="h-4 w-2/3 dv-skeleton" />
                                        <Skeleton className="h-5 w-16 dv-skeleton" />
                                    </div>
                                    <Skeleton className="h-3 w-1/3 dv-skeleton" />
                                    <div className="dv-skeleton-meta">
                                        {Array.from({ length: 4 }).map((__, i) => (
                                            <Skeleton key={i} className="h-3 w-full dv-skeleton" />
                                        ))}
                                    </div>
                                    <Skeleton className="h-8 w-full dv-skeleton" />
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <EmptyState
                            icon={Laptop}
                            title="Impossible de charger les appareils."
                            subtitle="Réessayez dans un instant."
                        />
                    ) : devices.length === 0 ? (
                        <EmptyState
                            icon={Laptop}
                            title="Aucun appareil trouvé"
                            subtitle={
                                filtresActifs
                                    ? "Aucun appareil ne correspond aux filtres actifs."
                                    : "Aucun appareil dans cette filiale."
                            }
                        />
                    ) : viewMode === "table" ? (
                        <GenericTable columns={deviceColumns} data={devices} />
                    ) : (
                        <div className="ev-grid dv-grid">
                            {devices.map((d) => {
                                const status = d.status || d.nom_statut || "UNKNOWN";
                                const email = d.utilisateur_email || "Non renseigné";
                                return (
                                    <article
                                        className="ev-card dv-card"
                                        key={d.id_device || d.serial_number}
                                    >
                                        <div className="dv-card-top">
                                            <div className="dv-card-heading">
                                                <h3
                                                    className="dv-card-title"
                                                    title={d.modele || "Modèle inconnu"}
                                                >
                                                    {d.modele || "Modèle inconnu"}
                                                </h3>
                                                <span className="dv-serial">
                                                    <span className="dv-serial-value">
                                                        {d.serial_number || "—"}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        className="dv-copy-btn"
                                                        onClick={() => handleCopySN(d.serial_number)}
                                                        aria-label="Copier le numéro de série"
                                                        title="Copier le numéro de série"
                                                    >
                                                        {copiedSN === d.serial_number ? (
                                                            <Check size={12} />
                                                        ) : (
                                                            <Copy size={12} />
                                                        )}
                                                    </button>
                                                </span>
                                            </div>
                                            <span className={`dv-status ${classeStatut(status)}`}>
                                                {status}
                                            </span>
                                        </div>

                                        <dl className="dv-meta">
                                            <dt>IP</dt>
                                            <dd className="sfi-mono">{d.ip_adress || "N/A"}</dd>
                                            <dt>OS</dt>
                                            <dd>{d.chromeos_version || "—"}</dd>
                                            <dt>Filiale</dt>
                                            <dd>{d.filiale || "—"}</dd>
                                            <dt>Utilisateur</dt>
                                            <dd className="dv-meta-user">
                                                <span title={email}>{email}</span>
                                            </dd>
                                        </dl>

                                        <button
                                            type="button"
                                            className="ev-action dv-action"
                                            onClick={() => navigate(`/device/${d.id || d.id_device}`)}
                                        >
                                            Voir détail <ChevronRight size={13} />
                                        </button>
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

            {selectedDevice &&
                createPortal(
                    <div
                        className="dv-modal-overlay"
                        onClick={() => setSelectedDevice(null)}
                    >
                        <div
                            className="dv-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="dv-modal-title-filiale"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="dv-modal-head">
                                <div className="dv-modal-head-main">
                                    <div className="dv-modal-icon">
                                        <Users size={16} />
                                    </div>
                                    <div className="min-w-0">
                                        <h2 className="dv-modal-title" id="dv-modal-title-filiale">
                                            Historique des utilisateurs récents
                                        </h2>
                                        <p className="dv-modal-subtitle">
                                            {selectedDevice.modele || "Appareil"}{" "}
                                            <span className="sfi-mono">
                                                ({selectedDevice.serial_number || "—"})
                                            </span>
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    className="dv-modal-close"
                                    onClick={() => setSelectedDevice(null)}
                                    aria-label="Fermer"
                                    autoFocus
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="dv-modal-body">
                                {selectedDevice.utilisateurs_recents &&
                                    selectedDevice.utilisateurs_recents.length > 0 ? (
                                    selectedDevice.utilisateurs_recents.map((u, index) => {
                                        const userEmail =
                                            typeof u === "string"
                                                ? u
                                                : u.email || u.userEmail || "Inconnu";
                                        const isLatest =
                                            index ===
                                            selectedDevice.utilisateurs_recents.length - 1;
                                        return (
                                            <div
                                                key={index}
                                                className={
                                                    isLatest ? "dv-recent is-latest" : "dv-recent"
                                                }
                                            >
                                                <div className="dv-recent-main">
                                                    <span className="dv-recent-icon">
                                                        <User size={13} />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="dv-recent-email" title={userEmail}>
                                                            {userEmail}
                                                        </p>
                                                        {isLatest && (
                                                            <span className="dv-recent-badge">
                                                                Dernier connecté
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className="dv-recent-index">
                                                    #{index + 1}
                                                </span>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="dv-modal-empty">
                                        <User size={26} />
                                        <p>
                                            Aucun utilisateur récent enregistré pour ce
                                            périphérique.
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="dv-modal-foot">
                                <button
                                    type="button"
                                    className="dv-modal-close-btn"
                                    onClick={() => setSelectedDevice(null)}
                                >
                                    Fermer
                                </button>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </div>
    );
}

export default ListeDeviceFiliale;
