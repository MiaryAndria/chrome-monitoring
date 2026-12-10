import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AnimatedNumber from "../../components/AnimatedNumber";
import { Bell, Search, Tag, Building2, User, List, LayoutGrid, ChevronLeft, ChevronRight } from "lucide-react";
import GenericTable from "../../components/GenericTable";
import EmptyState from "../../components/EmptyState";
import usePaginatedData from "../../hooks/usePaginatedData";
import DateHeureFilter from "../component/DateHeureFilter";
import FilialeDropdown from "../component/FilialeDropdown";
import SelectClair from "../component/SelectClair";
import { getEvenementsResolues, getListeTypeEvenement } from "../../fonction/eventFonction";
import { getListeFiliale } from "../../fonction/filialeFonction";
import { formatDateTime } from "../../fonction/utils/util";
import "../../css/events.css";

const NF = new Intl.NumberFormat("fr-FR");


import { eventTypeStyle } from "../../styles/palette";

const couleurType = (t) => eventTypeStyle(t).ink;


function ListeResolue() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [type, setType] = useState("TOUS");
    const [filiale, setFiliale] = useState("");
    const [utilisateurRecent, setUtilisateurRecent] = useState("");
    const [applique, setApplique] = useState({ type: "TOUS", filiale: "", user: "", recherche: "" });

    const [dateDebut, setDateDebut] = useState("");
    const [heureDebut, setHeureDebut] = useState("00:00");
    const [dateFin, setDateFin] = useState("");
    const [heureFin, setHeureFin] = useState("23:59");
    const [datetimeDebut, setDatetimeDebut] = useState("");
    const [datetimeFin, setDatetimeFin] = useState("");

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [viewMode, setViewMode] = useState("grid");
    const [railOuvert, setRailOuvert] = useState(true);
    const [listeTypes, setListeTypes] = useState([]);
    const [listeFiliales, setListeFiliales] = useState([]);
    const [compteurs, setCompteurs] = useState({ tous: 0, kernel: 0, ec: 0 });

    const chargerTypes = async () => {
        try {
            const d = await getListeTypeEvenement();
            setListeTypes(d || []);
        } catch (e) {
            console.log(e);
        }
    };

    const chargerFiliales = async () => {
        try {
            const d = await getListeFiliale();
            setListeFiliales(d || []);
        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        chargerTypes();
        chargerFiliales();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filtres = {
        recherche: applique.recherche || undefined,
        type_evenement: applique.type !== "TOUS" ? applique.type : undefined,
        filiale: applique.filiale || undefined,
        utilisateur_recent: applique.user || undefined,
        datetime_from: datetimeDebut || undefined,
        datetime_to: datetimeFin || undefined,
    };

    const { items: evenements, total, totalPages, loading, error } = usePaginatedData(
        getEvenementsResolues,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        filtres
    );

    /* Compteurs du bandeau : on interroge la MÊME source que la liste
       (événements résolus), avec les filtres courants mais sans le type,
       pour que le total et les tuiles soient toujours cohérents.
       page_size = 1 : on ne lit que le champ `total` de la réponse. */
    // Filtres communs aux trois requêtes
    const getFiltresBase = () => ({
        recherche: applique.recherche || undefined,
        filiale: applique.filiale || undefined,
        utilisateur_recent: applique.user || undefined,
        datetime_from: datetimeDebut || undefined,
        datetime_to: datetimeFin || undefined,
        page: 1,
        page_size: 1,
    });

    // Nombre d'événements résolus pour un type (sans type = tous)
    const compterResolus = async (typeEvenement) => {
        const filtres = getFiltresBase();
        if (typeEvenement) filtres.type_evenement = typeEvenement;
        const reponse = await getEvenementsResolues(filtres);
        return reponse?.total || 0;
    };

    const chargerCompteurs = async () => {
        try {
            const tous = await compterResolus();
            const kernel = await compterResolus("CRASH_TYPE_KERNEL");
            const ec = await compterResolus("CRASH_TYPE_EMBEDDED_CONTROLLER");
            setCompteurs({ tous, kernel, ec });
        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        chargerCompteurs();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [applique.recherche, applique.filiale, applique.user, datetimeDebut, datetimeFin]);
    
    const colonnes = useMemo(() => [
        { header: "Date", render: (ev) => <span>{formatDateTime(ev.date_evenement)}</span> },
        { header: "Type", render: (ev) => <strong style={{ color: couleurType(ev.type_evenement) }}>{String(ev.type_evenement || "-").replace("CRASH_TYPE_", "")}</strong> },
        { header: "Cause", render: (ev) => <span>{ev.cause_class || "-"}</span> },
        { header: "Utilisateur", render: (ev) => <span>{ev.last_user || "-"}</span> },
        { header: "Appareil", render: (ev) => <span>{ev.serial_number || ev.modele || "-"}</span> },
        {
            header: "Détail",
            render: (ev) => (
                <button type="button" className="ev-action" style={{ height: 26 }} onClick={() => navigate(`/event/resolue/${ev.id}`)}>
                    Voir
                </button>
            ),
        },
    ], [navigate]);

    const appliquerFiltres = () => {
        setApplique({ type, filiale, user: utilisateurRecent, recherche: search });
        setPage(1);
    };

    const filtrerByDate = () => {
        setDatetimeDebut(dateDebut ? `${dateDebut}T${heureDebut || "00:00"}:00` : "");
        setDatetimeFin(dateFin ? `${dateFin}T${heureFin || "23:59"}:59` : "");
        setPage(1);
    };

    const reinitialiser = () => {
        setSearch("");
        setType("TOUS");
        setFiliale("");
        setUtilisateurRecent("");
        setDateDebut("");
        setHeureDebut("00:00");
        setDateFin("");
        setHeureFin("23:59");
        setDatetimeDebut("");
        setDatetimeFin("");
        setApplique({ type: "TOUS", filiale: "", user: "", recherche: "" });
        setPage(1);
    };

    const nbAutres = Math.max(0, compteurs.tous - compteurs.kernel - compteurs.ec);

    const cellules = [
        { label: "Nombre total d’événements résolus", valeur: compteurs.tous, type: "TOUS" },
        { label: "Événements KERNEL", valeur: compteurs.kernel, type: "CRASH_TYPE_KERNEL" },
        { label: "Événements EC", valeur: compteurs.ec, type: "CRASH_TYPE_EMBEDDED_CONTROLLER" },
        { label: "Autres événements", valeur: nbAutres, type: null },
    ];

    return (
        <div className="ev">
            <section className="ev-band">
                <div className="ev-band-grid">
                    {cellules.map((c) => (
                        c.type ? (
                            <button
                                key={c.label}
                                type="button"
                                className="ev-band-cell"
                                onClick={() => {
                                    setType(c.type);
                                    setApplique((prev) => ({ ...prev, type: c.type }));
                                    setPage(1);
                                }}
                            >
                                <span className="ev-band-label">{c.label}</span>
                                <span className="ev-band-value"><AnimatedNumber value={c.valeur || 0} /></span>
                            </button>
                        ) : (
                            <div className="ev-band-cell" key={c.label}>
                                <span className="ev-band-label">{c.label}</span>
                                <span className="ev-band-value"><AnimatedNumber value={c.valeur || 0} /></span>
                            </div>
                        )
                    ))}
                </div>
            </section>

            <div className="ev-surface">
                <aside className={railOuvert ? "ev-rail" : "ev-rail is-collapsed"}>
                    <div className="ev-rail-head">
                        <span className="ev-rail-title">Filtres</span>
                        <button type="button" className="ev-rail-toggle" onClick={() => setRailOuvert((o) => !o)}>
                            {railOuvert ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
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
                                    value={type}
                                    placeholder="Tous"
                                    onChange={setType}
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

                            <div className="ev-actions">
                                <button type="button" className="ev-btn ev-btn--primary" onClick={() => { appliquerFiltres(); filtrerByDate(); }}>Filtrer</button>
                                <button type="button" className="ev-btn ev-btn--ghost" onClick={reinitialiser}>Réinitialiser</button>
                            </div>
                        </div>
                    ) : null}
                </aside>

                <div className="ev-main">
                    <div className="ev-toolbar">
                        <span className="ev-label">{NF.format(total)} événement(s) résolu(s)</span>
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
                            <button type="button" className="ev-pill" onClick={() => navigate("/liste/event")}>Voir les actifs</button>
                            <div className="ev-seg">
                                <button type="button" className={viewMode === "table" ? "ev-seg-btn is-active" : "ev-seg-btn"} onClick={() => setViewMode("table")}><List size={13} /></button>
                                <button type="button" className={viewMode === "grid" ? "ev-seg-btn is-active" : "ev-seg-btn"} onClick={() => setViewMode("grid")}><LayoutGrid size={13} /></button>
                            </div>
                        </div>
                    </div>

                    {error ? (
                        <EmptyState icon={Bell} title="Impossible de charger les événements résolus." />
                    ) : viewMode === "table" ? (
                        <GenericTable columns={colonnes} data={evenements} />
                    ) : (
                        <div className="ev-grid">
                            {evenements.map((ev) => (
                                <article className="ev-card" key={ev.id}>
                                    <div className="ev-card-top">
                                        <span className="ev-card-title" style={{ color: couleurType(ev.type_evenement) }}>{String(ev.type_evenement || "Incident").replace("CRASH_TYPE_", "")}</span>
                                        <span className="ev-badge">{ev.cause_class || "Résolu"}</span>
                                    </div>
                                    <span className="ev-serial">{ev.serial_number || ev.modele || "—"}</span>
                                    <dl className="ev-meta">
                                        <dt>Date</dt><dd>{formatDateTime(ev.date_evenement)}</dd>
                                        <dt>Utilisateur</dt><dd>{ev.last_user || "inconnu"}</dd>
                                        <dt>Appareil</dt><dd>{ev.modele || "—"}</dd>
                                    </dl>
                                    <button type="button" className="ev-action" onClick={() => navigate(`/event/resolue/${ev.id}`)}>Voir le détail →</button>
                                </article>
                            ))}
                        </div>
                    )}

                    {!loading && total === 0 ? (
                        <EmptyState icon={Bell} title="Aucun événement résolu" subtitle="Aucun résultat pour ces filtres." />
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

export default ListeResolue;