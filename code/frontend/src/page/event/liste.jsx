import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import AnimatedNumber from "../../components/AnimatedNumber";
import { Bell, Search, Tag, Building2, User, List, LayoutGrid, ChevronLeft, ChevronRight } from "lucide-react";
import DateHeureFilter from "../component/DateHeureFilter";
import GenericTable from "../../components/GenericTable";
import EmptyState from "../../components/EmptyState";
import usePaginatedData from "../../hooks/usePaginatedData";
import { getEvenements, getListeTypeEvenement } from "../../fonction/eventFonction";
import { getDashboardSummary } from "../../fonction/deviceFonction";
import { getListeFiliale } from "../../fonction/filialeFonction";
import { formatDateTime } from "../../fonction/utils/util";
import FilialeDropdown from "../component/FilialeDropdown";
import SelectClair from "../component/SelectClair";
import '../../css/liste.css';
import '../../css/events.css';


import { eventTypeStyle } from "../../styles/palette";

const couleurType = (t) => eventTypeStyle(t).ink;


function ListeEvent() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const typeDepuisUrl = searchParams.get("type");

    const [listeTypes, setListeTypes] = useState([]);
    const [listeFiliales, setListeFiliales] = useState([]);
    const [search, setSearch] = useState("");
    const [dateDebut, setDateDebut] = useState('');
    const [heureDebut, setHeureDebut] = useState('00:00');
    const [dateFin, setDateFin] = useState('');
    const [heureFin, setHeureFin] = useState('23:59');
    const [datetimeDebutApplique, setDatetimeDebutApplique] = useState('');
    const [datetimeFinApplique, setDatetimeFinApplique] = useState('');
    const [erreurFiltreDate, setErreurFiltreDate] = useState('');
    const [typeEvenement, setTypeEvenement] = useState(typeDepuisUrl || "TOUS");
    const [filiale, setFiliale] = useState("");
    const [utilisateurRecent, setUtilisateurRecent] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [viewMode, setViewMode] = useState('grid');
    const [reloadKey] = useState(0);
    const [railOuvert, setRailOuvert] = useState(true);
    const [resume, setResume] = useState(null);
    const [applique, setApplique] = useState({ type: typeDepuisUrl || "TOUS", filiale: "", user: "", recherche: "" });

    const chargerResume = async () => {
        try {
            const d = await getDashboardSummary();
            setResume(d || null);
        } catch (e) {
            console.log(e);
        }
    };

    const chargerTypes = async () => {
        try {
            const dataTypes = await getListeTypeEvenement();
            setListeTypes(dataTypes || []);
        } catch (e) {
            console.error(e);
        }
    };

    const chargerFiliales = async () => {
        try {
            const dataFiliales = await getListeFiliale();
            setListeFiliales(dataFiliales || []);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        chargerResume();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        chargerTypes();
        chargerFiliales();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Répartition des événements
    const repartitionEvenements = Object.entries(resume?.repartition_evenements || {});

    const compterEvenements = (condition) =>
        repartitionEvenements
            .filter(([type]) => condition((type || "").toUpperCase()))
            .reduce((somme, [, n]) => somme + n, 0);

    const nbKernel = compterEvenements((t) => t.includes("KERNEL"));
    const nbEc = compterEvenements((t) => t.includes("CONTROLLER") || t.includes("EMBEDDED"));
    const nbApp = compterEvenements((t) => t.endsWith("BROWSER") || t.endsWith("_APP") || t === "APP");
    const nbAutres = Math.max(0, (resume?.nb_crashs || 0) - nbKernel - nbEc - nbApp);

    const filtresEvent = {
        recherche: applique.recherche || undefined,
        type_evenement: applique.type !== "TOUS" ? applique.type : undefined,
        filiale: applique.filiale || undefined,
        datetime_from: datetimeDebutApplique || undefined,
        datetime_to: datetimeFinApplique || undefined,
        utilisateur_recent: applique.user || undefined,
        reload: reloadKey,
    };

    const {
        items: evenements,
        total,
        totalPages,
        loading,
        error,
    } = usePaginatedData(
        getEvenements,
        showAll ? 1 : currentPage,
        showAll ? 10000 : pageSize,
        filtresEvent
    );

    const eventColumns = [
        { header: "Date", render: (ev) => <span className="text-[var(--sfi-slate)] text-xs font-mono">{formatDateTime(ev.date_evenement)}</span> },
        { header: "Type d'Incident", render: (ev) => <span className="font-bold text-[var(--sfi-navy)]">{ev.type_evenement}</span> },
        { header: "Cause", render: (ev) => <span className="text-[var(--sfi-slate)]">{ev.cause_class || '-'}</span> },
        { header: "Utilisateur", render: (ev) => <span className="text-[var(--sfi-teal-700)] font-medium truncate max-w-[150px] inline-block" title={ev.last_user}>{ev.last_user || '-'}</span> },
        { header: "Appareil", render: (ev) => <span className="font-mono text-[var(--sfi-slate)]">{ev.serial_number || ev.modele || ev.device_id || '-'}</span> },
        {
            header: "",
            render: (ev) => (
                <button
                    onClick={() => navigate(`/event/${ev.id}`)}
                    className="px-3 py-1.5 text-xs font-semibold text-[var(--sfi-teal-700)] bg-[var(--sfi-info-bg)] hover:bg-[var(--sfi-surface-2)] border border-[var(--sfi-border)] rounded-xl transition-all"
                >
                    Voir
                </button>
            )
        }
    ];

    const filtrerByDate = () => {
        setErreurFiltreDate('');
        if (!dateDebut && !dateFin) {
            setDatetimeDebutApplique('');
            setDatetimeFinApplique('');
            setCurrentPage(1);
            return;
        }
        setDatetimeDebutApplique(dateDebut ? `${dateDebut}T${heureDebut || '00:00'}:00` : '');
        setDatetimeFinApplique(dateFin ? `${dateFin}T${heureFin || '23:59'}:59` : '');
        setCurrentPage(1);
    };

    const appliquerFiltres = () => {
        setApplique({ type: typeEvenement, filiale, user: utilisateurRecent, recherche: search });
        setCurrentPage(1);
    };

    const reinitialiserFiltres = () => {
        setApplique({ type: "TOUS", filiale: "", user: "", recherche: "" });
        setSearch("");
        setTypeEvenement("TOUS");
        setFiliale("");
        setUtilisateurRecent("");
        setDateDebut('');
        setHeureDebut('00:00');
        setDateFin('');
        setHeureFin('23:59');
        setDatetimeDebutApplique('');
        setDatetimeFinApplique('');
        setCurrentPage(1);
    };

    useEffect(() => {
        if (!error) return;
        const msg = error?.response?.data?.error || error?.response?.data?.detail || '';
        const id = setTimeout(() => setErreurFiltreDate(msg), 0);
        return () => clearTimeout(id);
    }, [error]);

    // Les champs de filtre (type, filiale, utilisateur, recherche) ne doivent
    // rien recharger tant que l'on n'a pas cliqué sur « Filtrer » : pas de
    // remise à la page 1 automatique au changement d'un champ.


    const NF = new Intl.NumberFormat("fr-FR");
    const cellules = [
        { label: "Nombre total d’événements", valeur: total, type: "TOUS" },
        { label: "Nombre d’événements KERNEL", valeur: nbKernel, type: "CRASH_TYPE_KERNEL" },
        { label: "Nombre d’événements EC", valeur: nbEc, type: "CRASH_TYPE_EMBEDDED_CONTROLLER" },
        { label: "Autres événements", valeur: nbAutres, type: "UNKNOWN" },
    ];

    return (
        <div className="ev">
            <section className="ev-band">
                <div className="ev-band-grid">
                    {cellules.map((c) => (
                        <button
                            key={c.label}
                            type="button"
                            className="ev-band-cell"
                            onClick={() => {
                                setTypeEvenement(c.type);
                                setApplique((prev) => ({ ...prev, type: c.type }));
                                setCurrentPage(1);
                            }}
                        >
                            <span className="ev-band-label">{c.label}</span>
                            <span className="ev-band-value"><AnimatedNumber value={c.valeur || 0} /></span>
                        </button>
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
                            onClick={() => setRailOuvert((open) => !open)}
                            aria-label={railOuvert ? "Replier le rail de dates" : "Déplier le rail de dates"}
                        >
                            {railOuvert ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                        </button>
                    </div>
                    {railOuvert ? (
                        <div className="ev-rail-body">
                            <div className="ev-field">
                                <span className="ev-label ev-label--ico"><Search size={11} /> Recherche</span>
                                <input className="ev-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="numéro de série, modèle" />
                            </div>
                            <div className="ev-field">
                                <span className="ev-label ev-label--ico"><Tag size={11} /> Type</span>
                                <SelectClair
                                    value={typeEvenement}
                                    placeholder="Tous"
                                    onChange={(v) => setTypeEvenement(v)}
                                    options={[
                                        { value: "TOUS", label: "Tous" },
                                        ...listeTypes.map((t) => {
                                            const v = typeof t === "string" ? t : (t && t.type) || "";
                                            return { value: v, label: v.replace("CRASH_TYPE_", "") };
                                        }),
                                    ]}
                                />
                            </div>
                            <div className="ev-field">
                                <span className="ev-label ev-label--ico"><Building2 size={11} /> Filiale</span>
                                <FilialeDropdown listeFiliales={listeFiliales} filiale={filiale} setFiliale={setFiliale} />
                            </div>
                            <div className="ev-field">
                                <span className="ev-label ev-label--ico"><User size={11} /> Utilisateur récent</span>
                                <input className="ev-input" value={utilisateurRecent} onChange={(e) => setUtilisateurRecent(e.target.value)} placeholder="adresse email" />
                            </div>
                            <div className="ev-datehide">
                                <DateHeureFilter
                                    dateDebut={dateDebut} heureDebut={heureDebut} dateFin={dateFin} heureFin={heureFin}
                                    setDateDebut={setDateDebut} setHeureDebut={setHeureDebut}
                                    setDateFin={setDateFin} setHeureFin={setHeureFin}
                                    onFilter={filtrerByDate}
                                />
                            </div>
                            {erreurFiltreDate ? <p className="ev-error">{erreurFiltreDate}</p> : null}
                            <div className="ev-actions">
                                <button type="button" className="ev-btn ev-btn--primary" onClick={() => { appliquerFiltres(); filtrerByDate(); }}>Filtrer</button>
                                <button type="button" className="ev-btn ev-btn--ghost" onClick={reinitialiserFiltres}>Réinitialiser</button>
                            </div>
                        </div>
                    ) : null}
                </aside>

                <div className="ev-main">
                    <div className="ev-toolbar">
                        <span className="ev-label">{NF.format(total)} événement(s)</span>
                        <div className="ev-toolbar-right">
                            <label className="ev-pagesize">
                                Par page
                                <div className="ev-pagesize-dd">
                                    <SelectClair
                                        value={showAll ? "all" : pageSize}
                                        options={[{ value: 5, label: "5" }, { value: 10, label: "10" }, { value: "all", label: "Tout" }]}
                                        onChange={(v) => {
                                            if (v === "all") { setShowAll(true); }
                                            else { setShowAll(false); setPageSize(Number(v)); }
                                            setCurrentPage(1);
                                        }}
                                    />
                                </div>
                            </label>
                            <button type="button" className="ev-pill" onClick={() => navigate("/event/resolue/liste")}>Voir résolues</button>
                            <div className="ev-seg">
                                <button type="button" className={viewMode === "table" ? "ev-seg-btn is-active" : "ev-seg-btn"} onClick={() => setViewMode("table")}><List size={13} /></button>
                                <button type="button" className={viewMode === "grid" ? "ev-seg-btn is-active" : "ev-seg-btn"} onClick={() => setViewMode("grid")}><LayoutGrid size={13} /></button>
                            </div>
                        </div>
                    </div>

                    {viewMode === "table" ? (
                        <GenericTable columns={eventColumns} data={evenements} />
                    ) : (
                        <div className="ev-grid">
                            {evenements.map((ev) => (
                                <article className="ev-card" key={ev.id}>
                                    <div className="ev-card-top">
                                        <span className="ev-card-title" style={{ color: couleurType(ev.type_evenement) }}>{String(ev.type_evenement || "Incident").replace("CRASH_TYPE_", "")}</span>
                                        <span className="ev-badge">{ev.cause_class || "En session"}</span>
                                    </div>
                                    <span className="ev-serial">{ev.serial_number || ev.modele || "—"}</span>
                                    <dl className="ev-meta">
                                        <dt>Date</dt><dd>{formatDateTime(ev.date_evenement)}</dd>
                                        <dt>Utilisateur</dt><dd>{ev.last_user || "inconnu"}</dd>
                                        <dt>Appareil</dt><dd>{ev.modele || "—"}</dd>
                                    </dl>
                                    <button type="button" className="ev-action" onClick={() => navigate(`/event/${ev.id}`)}>Faire diagnostic →</button>
                                </article>
                            ))}
                        </div>
                    )}

                    {total === 0 && !loading ? (
                        <EmptyState icon={Bell} title="Aucun événement trouvé" subtitle="Aucun résultat pour ces filtres." />
                    ) : null}

                    <div className="ev-foot">
                        <button type="button" className="ev-pill" disabled={currentPage <= 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>Précédent</button>
                        <span>{currentPage} / {totalPages || 1}</span>
                        <button type="button" className="ev-pill" disabled={currentPage >= totalPages} onClick={() => setCurrentPage((p) => p + 1)}>Suivant</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ListeEvent;