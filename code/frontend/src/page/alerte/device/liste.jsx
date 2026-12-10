import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Tag, Building2, User, List, LayoutGrid, Bell } from "lucide-react";
import EmptyState from "../../../components/EmptyState";
import GenericTable from "../../../components/GenericTable";
import AlertesBento from "../../component/AlertesBento";
import SelectClair from "../../component/SelectClair";
import FilialeDropdown from "../../component/FilialeDropdown";
import DateHeureFilter from "../../component/DateHeureFilter";
import usePaginatedData from "../../../hooks/usePaginatedData";
import { getListeAlertePage, getListeType } from "../../../fonction/alerteFonction";
import { getListeFiliale } from "../../../fonction/filialeFonction";
import { formatDateTime } from "../../../fonction/utils/util";
import { ALERT_STYLES, alertFill } from "../../../styles/palette";
import "../../../css/events.css";
import "../../../css/alertes.css";

const NF = new Intl.NumberFormat("fr-FR");
const ALERT_INKS = ALERT_STYLES.map((s) => s.ink);

function ListeAlerte() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [type, setType] = useState("TOUS");
    const [filiale, setFiliale] = useState("");
    const [utilisateurRecent, setUtilisateurRecent] = useState("");
    const [applique, setApplique] = useState({ search: "", type: "TOUS", filiale: "", user: "" });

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
    const [types, setTypes] = useState([]);
    const [filiales, setFiliales] = useState([]);
    const [statsTypes, setStatsTypes] = useState([]);

    const chargerTypes = async () => {
        try {
            const d = await getListeType();
            setTypes(d || []);
        } catch (e) {
            console.log(e);
        }
    };

    const chargerFiliales = async () => {
        try {
            const d = await getListeFiliale();
            setFiliales(d || []);
        } catch (e) {
            console.log(e);
        }
    };

    // Répartition par type : on parcourt toutes les pages pour que le total
    // du bandeau et la somme des segments soient toujours égaux.
    // Répartition par type : un appel minuscule par type (page_size = 1) et on
    // ne lit que le champ `total`. Beaucoup plus rapide que de parcourir les
    // milliers de lignes ; le résidu éventuel devient « AUTRES ».
    const getValeursTypes = () => {
        const valeurs = [];
        for (const t of types) {
            const valeur = typeof t === "string" ? t : (t && (t.type || t.nom)) || "";
            if (valeur) valeurs.push(valeur);
        }
        return valeurs;
    };

    // Types à compter : celui choisi dans le filtre, sinon tous
    const getCibles = () => {
        if (applique.type !== "TOUS") return [applique.type];
        return getValeursTypes();
    };

    // Filtres communs à toutes les requêtes
    const getFiltresBase = () => ({
        page: 1,
        page_size: 1,
        date_debut: datetimeDebut || undefined,
        date_fin: datetimeFin || undefined,
        search: applique.search || undefined,
        filiale: applique.filiale || undefined,
        utilisateur_recent: applique.user || undefined,
    });

    // Nombre d'alertes pour un type
    const compterParType = async (typeAlerte) => {
        const reponse = await getListeAlertePage({ ...getFiltresBase(), type: typeAlerte });
        return Number(reponse?.total) || 0;
    };

    const chargerStats = async () => {
        try {
            setStatsTypes([]);
            const cibles = getCibles();
            if (!cibles.length) return;

            const stats = [];
            for (const typeAlerte of cibles) {
                const value = await compterParType(typeAlerte);
                if (value > 0) {
                    stats.push({ label: String(typeAlerte).replace("ALERTE_", ""), value });
                }
            }
            setStatsTypes(stats);
        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        chargerTypes();
        chargerFiliales();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        chargerStats();
    }, [types, datetimeDebut, datetimeFin, applique.search, applique.filiale, applique.user, applique.type]);

    const filtres = {
        date_debut: datetimeDebut || undefined,
        date_fin: datetimeFin || undefined,
        type: applique.type !== "TOUS" ? applique.type : undefined,
        search: applique.search || undefined,
        filiale: applique.filiale || undefined,
        utilisateur_recent: applique.user || undefined,
    };

    const { items: alertes, total, totalPages, loading, error } = usePaginatedData(
        getListeAlertePage,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        filtres
    );

    const parType = useMemo(() => {
        const base = [...statsTypes];
        const somme = base.reduce((acc, p) => acc + p.value, 0);
        const reste = Math.max(0, (total || 0) - somme);
        if (reste > 0) base.push({ label: "AUTRES", value: reste });
        return base
            .sort((a, b) => b.value - a.value)
            .map((p) => ({ ...p, color: alertFill(p.label) }));
    }, [statsTypes, total]);

    const colonnes = useMemo(() => [
        { header: "Type", render: (a) => <strong>{String(a.type || "—").replace("ALERTE_", "")}</strong> },
        { header: "Série", render: (a) => <span>{a.serial_number || "—"}</span> },
        { header: "Utilisateur", render: (a) => <span>{a.utilisateur_recent || "utilisateur inconnu"}</span> },
        { header: "Date", render: (a) => <span>{formatDateTime(a.date)}</span> },
        {
            header: "Appareil",
            render: (a) => (
                <button type="button" className="ev-action" style={{ height: 26 }} onClick={() => navigate(`/device/${a.id_device}`)}>
                    Voir
                </button>
            ),
        },
    ], [navigate]);

    const appliquer = () => {
        setApplique({ search, type, filiale, user: utilisateurRecent });
        setPage(1);
    };

    const filtrerDates = () => {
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
        setApplique({ search: "", type: "TOUS", filiale: "", user: "" });
        setPage(1);
    };

    return (
        <div className="ev">
            <AlertesBento
                label="Nombre total d’alertes actives"
                total={total || 0}
                segments={parType}
            />

            <div className="ev-surface">
                <aside className={railOuvert ? "ev-rail" : "ev-rail is-collapsed"}>
                    <div className="ev-rail-head">
                        <span className="ev-rail-title">Filtres</span>
                        <button type="button" className="ev-rail-toggle" onClick={() => setRailOuvert((o) => !o)}>
                            {railOuvert ? "‹" : "»"}
                        </button>
                    </div>

                    {railOuvert ? (
                        <div className="ev-rail-body">
                            <div className="ev-field">
                                <span className="ev-label ev-label--ico"><Search size={11} /> Recherche</span>
                                <input className="ev-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="numéro de série, message" />
                            </div>

                            <div className="ev-field">
                                <span className="ev-label ev-label--ico"><Tag size={11} /> Type</span>
                                <SelectClair
                                    value={type}
                                    placeholder="Tous"
                                    onChange={setType}
                                    options={[
                                        { value: "TOUS", label: "Tous" },
                                        ...types.map((t) => {
                                            const v = typeof t === "string" ? t : (t && (t.type || t.nom)) || "";
                                            return { value: v, label: String(v).replace("ALERTE_", "") };
                                        }),
                                    ]}
                                />
                            </div>

                            <div className="ev-field">
                                <span className="ev-label ev-label--ico"><Building2 size={11} /> Filiale</span>
                                <FilialeDropdown listeFiliales={filiales} filiale={filiale} setFiliale={setFiliale} />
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
                                    onFilter={filtrerDates}
                                />
                            </div>

                            <div className="ev-actions">
                                <button type="button" className="ev-btn ev-btn--primary" onClick={() => { appliquer(); filtrerDates(); }}>Filtrer</button>
                                <button type="button" className="ev-btn ev-btn--ghost" onClick={reinitialiser}>Réinitialiser</button>
                            </div>
                        </div>
                    ) : null}
                </aside>

                <div className="ev-main">
                    <div className="ev-toolbar">
                        <span className="ev-label">{NF.format(total || 0)} alerte(s) active(s)</span>
                        <div className="ev-toolbar-right">
                            <button type="button" className="ev-pill" onClick={() => navigate("/alerte/device/resolue")}>Voir résolues</button>
                            <div className="ev-seg">
                                <button type="button" className={viewMode === "table" ? "ev-seg-btn is-active" : "ev-seg-btn"} onClick={() => setViewMode("table")}><List size={13} /></button>
                                <button type="button" className={viewMode === "grid" ? "ev-seg-btn is-active" : "ev-seg-btn"} onClick={() => setViewMode("grid")}><LayoutGrid size={13} /></button>
                            </div>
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

                    {error ? (
                        <EmptyState icon={Bell} title="Impossible de charger les alertes." />
                    ) : viewMode === "table" ? (
                        <GenericTable columns={colonnes} data={alertes} />
                    ) : (
                        <div className="ev-grid">
                            {alertes.map((a) => {
                                const label = String(a.type || "ALERTE").replace("ALERTE_", "");
                                const idx = Math.max(0, parType.findIndex((p) => p.label === label));
                                const color = ALERT_INKS[idx % ALERT_INKS.length];
                                return (
                                    <article className="ev-card" key={a.id}>
                                        <div className="ev-card-top">
                                            <span className="ev-card-title" style={{ color }}>{label}</span>
                                            <span className="ev-badge">Active</span>
                                        </div>
                                        <span className="ev-serial">{a.serial_number || "—"}</span>
                                        <dl className="ev-meta">
                                            <dt>Utilisateur</dt><dd>{a.utilisateur_recent || "inconnu"}</dd>
                                            <dt>Date</dt><dd>{formatDateTime(a.date)}</dd>
                                            <dt>Message</dt><dd>{a.message || "—"}</dd>
                                        </dl>
                                        <button type="button" className="ev-action" onClick={() => navigate(`/device/${a.id_device}`)}>
                                            Voir l’appareil →
                                        </button>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {!loading && total === 0 ? (
                        <EmptyState icon={Bell} title="Aucune alerte active" subtitle="Aucun résultat pour ces filtres." />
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

export default ListeAlerte;