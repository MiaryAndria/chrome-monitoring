import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Loader2, RefreshCw } from 'lucide-react';
import GenericTable from '../../components/GenericTable';
import EmptyState from '../../components/EmptyState';
import TableSkeleton from '../../components/skeletons/TableSkeleton';
import usePaginatedData from '../../hooks/usePaginatedData';
import SelectClair from '../component/SelectClair';
import {getDetailSynchronisation,getListeSynchronisation,getSynchronisationEnCours,getStatutsSynchronisation,} from '../../fonction/synchronisationFonction';
import { formatDate, formatDateTime,libelleStatut,tonStatut,StatutBadge,formatDuree,normaliserJournal,extraireEtapes,humaniserEtape,formatInactivite,parseHorodatage } from '../../fonction/utils/util';
import '../../css/events.css';
import '../../css/synchronisation.css';

const NF = new Intl.NumberFormat('fr-FR');

/* Une synchro qui n'a plus donné signe de vie pendant ce délai est considérée bloquée. */
const SYNC_INACTIF_MS = 15 * 60 * 1000;

/* Étapes affichées sous la jauge, dans l'ordre du journal backend
   (à partir de google_credential). La jauge est calculée sur ces étapes. */
const ETAPES_DETAILS = [
    { key: 'google_credential', label: 'Authentification Google' },
    { key: 'google_telemetrie', label: 'Télémétrie Google' },
    { key: 'google_devices', label: 'Appareils Google' },
    { key: 'google_crashs', label: 'Événements Google' },
    { key: 'google_total_parallele', label: 'Récupération Google (total)' },
    { key: 'enrichissement_crashs', label: 'Enrichissement des crashs' },
    { key: 'db_devices', label: 'Enregistrement des appareils' },
    { key: 'db_telemetrie', label: 'Télémétrie en base' },
    { key: 'db_imprimantes', label: 'Imprimantes en base' },
    { key: 'db_evenements', label: 'Événements en base' },
    { key: 'synchroniser_tout_total', label: 'Synchronisation complète' },
    { key: 'update_resultat', label: 'Mise à jour du résultat' },
];

/* Étapes technique antérieures à google_credential, volontairement non affichées. */
const ETAPES_IGNOREES = new Set(['lecture_curseur', 'insert_historique']);

const LIBELLES_STATUT = {
    TERMINER: 'Terminé',
    ECHEC: 'Échec',
    EN_COURS: 'En cours',
    COMMENCER: 'Commencé',
};


function SynchronisationListe() {
    const navigate = useNavigate();
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [statut, setStatut] = useState('');
    const [date_debut, setDateDebut] = useState('');
    const [date_fin, setDateFin] = useState('');
    const [applied, setApplied] = useState({});
    const [statuts, setStatuts] = useState([]);
    const [enCours, setEnCours] = useState(null);
    const [termine, setTermine] = useState(null);
    const [maintenant, setMaintenant] = useState(0);
    const [reload, setReload] = useState(0);
    const [railOuvert, setRailOuvert] = useState(true);

    // Valeurs conservées d'un cycle de polling à l'autre (à la place des `let`)
    const enVolRef = useRef(false);
    const dernierRef = useRef(null);
    const timeoutFinRef = useRef(null);

    const { items: synch, total, totalPages, loading, error } = usePaginatedData(
        getListeSynchronisation,
        showAll ? 1 : currentPage,
        showAll ? 10000 : pageSize,
        { ...applied, reload }
    );

    // Statuts alimentés par l'API (jamais figés dans le code)
    const chargerStatuts = async () => {
        try {
            const data = await getStatutsSynchronisation();
            setStatuts((data || []).map((s) => ({ value: s, label: libelleStatut(s) })));
        } catch (e) {
            console.log(e);
        }
    };

    // La synchro vient de se terminer : on garde « Terminée » 4 s,
    // puis le bandeau disparaît (logique d'origine).
    const afficherTermine = async () => {
        const snapshot = {
            ...dernierRef.current,
            date_fin: dernierRef.current.date_fin || new Date().toISOString(),
            journal: { ...(dernierRef.current.journal || {}), progression: 100 },
        };
        dernierRef.current = null;

        setTermine(snapshot);
        setReload((r) => r + 1);
        timeoutFinRef.current = setTimeout(() => setTermine(null), 4000);

        // Récupère le journal final (étapes complètes) pendant l'affichage 4 s.
        try {
            const detail = await getDetailSynchronisation(snapshot.id);
            if (!detail) return;
            setTermine((actuel) => (
                actuel && actuel.id === detail.id ? detail : actuel
            ));
        } catch (e) {
            console.log(e);
        }
    };

    // Un cycle de polling, sans requêtes superposées
    const chargerSynchroEnCours = async () => {
        if (enVolRef.current) return;
        enVolRef.current = true;
        try {
            const data = await getSynchronisationEnCours();
            setMaintenant(Date.now());

            if (data) {
                if (timeoutFinRef.current) {
                    clearTimeout(timeoutFinRef.current);
                    timeoutFinRef.current = null;
                }
                dernierRef.current = data;
                setEnCours(data);
                setTermine(null);
            } else {
                setEnCours(null);
                if (dernierRef.current) afficherTermine();
            }
        } catch (e) {
            console.log(e);
        } finally {
            enVolRef.current = false;
        }
    };

    useEffect(() => {
        chargerStatuts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Suivi de la synchro en cours (polling léger)
    useEffect(() => {
        chargerSynchroEnCours();
        const timer = setInterval(chargerSynchroEnCours, 2000);

        const onVisible = () => {
            if (document.visibilityState === 'visible') chargerSynchroEnCours();
        };
        const onFocus = () => chargerSynchroEnCours();
        document.addEventListener('visibilitychange', onVisible);
        window.addEventListener('focus', onFocus);

        return () => {
            clearInterval(timer);
            if (timeoutFinRef.current) clearTimeout(timeoutFinRef.current);
            document.removeEventListener('visibilitychange', onVisible);
            window.removeEventListener('focus', onFocus);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filtresActifs = Boolean(
        statut || date_debut || date_fin || applied.statut || applied.date_debut || applied.date_fin
    );

    const filtrer = () => {
        setApplied({
            statut: statut || undefined,
            date_debut: date_debut ? `${date_debut}T00:00:00` : undefined,
            date_fin: date_fin ? `${date_fin}T23:59:59` : undefined,
        });
        setCurrentPage(1);
    };

    const resetFilter = () => {
        setStatut('');
        setDateDebut('');
        setDateFin('');
        setApplied({});
        setCurrentPage(1);
    };

    // On affiche la synchro en cours ; à la fin elle reste 4 s en « Terminée ».
    const courante = enCours || termine;
    const estTermine = !enCours && !!termine;
    const journalCourant = normaliserJournal(courante?.journal);

    // Fraîcheur réelle : le battement de cœur `maj` (réécrit toutes les 3 s par
    // le backend) d'abord, sinon le dernier log, sinon la date de début.
    const dernierLog = journalCourant.logs?.[journalCourant.logs.length - 1];
    const derniereActivite = parseHorodatage(journalCourant.maj)
        || parseHorodatage(dernierLog?.ts)
        || parseHorodatage(enCours?.date_debut);
    const inactiviteMs = enCours && derniereActivite && maintenant
        ? Math.max(0, maintenant - derniereActivite.getTime())
        : 0;
    const enCoursInterrompu = Boolean(
        enCours && derniereActivite && maintenant && inactiviteMs > SYNC_INACTIF_MS
    );

    const etapes = extraireEtapes(journalCourant);
    const clesConnues = new Set(ETAPES_DETAILS.map((etape) => etape.key));
    const etapesAffichees = [
        ...ETAPES_DETAILS.map(({ key, label }) => ({ key, label, duree: etapes[key] })),
        ...Object.keys(etapes)
            .filter((cle) => !clesConnues.has(cle) && !ETAPES_IGNOREES.has(cle))
            .map((cle) => ({ key: cle, label: humaniserEtape(cle), duree: etapes[cle] })),
    ];

    const etapesFaites = estTermine
        ? ETAPES_DETAILS.length
        : ETAPES_DETAILS.filter(({ key }) => etapes[key] !== undefined).length;
    const progressionEtapes = Math.round((etapesFaites / ETAPES_DETAILS.length) * 100);
    const progression = estTermine
        ? 100
        : (etapesFaites > 0
            ? progressionEtapes
            : Math.max(0, Math.min(100, Number(journalCourant.progression) || 0)));

    const dateAffichee = estTermine
        ? (courante?.date_fin || courante?.date_debut)
        : courante?.date_debut;

    // La synchro affichée en haut est retirée du tableau
    const liste = courante ? synch.filter((s) => s.id !== courante.id) : synch;

    const colonnes = [
        {
            header: 'Source',
            className: 'sy-col-source',
            render: (s) => <strong className="sy-source">{s.source || '—'}</strong>,
        },
        {
            header: 'Lignes',
            className: 'sy-col-lignes',
            render: (s) => <span className="sy-lines">{NF.format(s.nb_lignes || 0)}</span>,
        },
        {
            header: 'Date début',
            className: 'sy-col-date',
            render: (s) => <span className="sy-date">{formatDateTime(s.date_debut)}</span>,
        },
        {
            header: 'Date fin',
            className: 'sy-col-date',
            render: (s) => <span className="sy-date">{formatDateTime(s.date_fin)}</span>,
        },
        {
            header: 'Fenêtre début',
            className: 'sy-col-fenetre',
            render: (s) => <span className="sy-date is-soft">{formatDateTime(s.fenetre_debut)}</span>,
        },
        {
            header: 'Fenêtre fin',
            className: 'sy-col-fenetre',
            render: (s) => <span className="sy-date is-soft">{formatDateTime(s.fenetre_fin)}</span>,
        },
        {
            header: 'Statut',
            className: 'sy-col-statut',
            render: (s) => <StatutBadge statut={s.statut} />,
        },
        {
            header: '',
            className: 'sy-col-action',
            render: (s) => (
                <button
                    type="button"
                    className="sy-link"
                    onClick={() => navigate(`/liste/synchronisation/${s.id}`)}
                >
                    Détails <ChevronRight size={12} />
                </button>
            ),
        },
    ];

    return (
        <div className="ev sy">
            {courante ? (
                <section className={`sy-head${estTermine ? ' is-done' : ''}${enCoursInterrompu ? ' is-interrupted' : ''}`}>
                    <div className="sy-top">
                        <div className="sy-heading">
                            <div className="sy-title-row">
                                <span className={`sy-head-icon${estTermine ? ' is-done' : ''}`}>
                                    {estTermine ? (
                                        <CheckCircle2 size={17} />
                                    ) : enCoursInterrompu ? (
                                        <AlertTriangle size={17} />
                                    ) : (
                                        <Loader2 size={18} className="sy-spin" />
                                    )}
                                </span>
                                <h1 className="sy-title">
                                    {estTermine
                                        ? 'Synchronisation terminée'
                                        : enCoursInterrompu
                                            ? 'Synchronisation interrompue'
                                            : 'Synchronisation en cours'}
                                </h1>
                                <span className="sy-id">#{courante.id}</span>
                            </div>
                            <p className="sy-sub">
                                {estTermine ? 'Terminée le ' : 'Démarrée le '}
                                <time>{formatDate(dateAffichee) || '—'}</time>
                                <span className="sy-sep">·</span>
                                Source <span className="sy-mono">{courante.source || '—'}</span>
                            </p>
                        </div>

                        <div className="sy-percent">
                            <span className="sy-percent-main">
                                <span className="sy-percent-value">{progression}</span>
                                <span className="sy-percent-unit">%</span>
                            </span>
                            <span className="sy-percent-label">Progression</span>
                        </div>
                    </div>

                    <div
                        className="sy-gauge"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={progression}
                        aria-label="Progression de la synchronisation"
                    >
                        <div className="sy-gauge-fill" style={{ width: `${progression}%` }} />
                    </div>

                    <div className="sy-details">
                        <div className="sy-details-head">
                            <span className="sy-details-title">
                                Étapes de la synchronisation
                                <span className="sy-steps-count">{etapesFaites}/{ETAPES_DETAILS.length}</span>
                            </span>
                            <span className="sy-details-note">
                                {estTermine ? (
                                    <>
                                        <CheckCircle2 size={12} />
                                        Terminée
                                    </>
                                ) : enCoursInterrompu ? (
                                    <>
                                        <AlertTriangle size={12} />
                                        Aucune mise à jour depuis {formatInactivite(inactiviteMs)}
                                    </>
                                ) : (
                                    <>
                                        <span className="sy-live-dot" aria-hidden="true" />
                                        Mise à jour en direct
                                    </>
                                )}
                            </span>
                        </div>

                        <div className="sy-steps">
                            {etapesAffichees.map(({ key, label, duree }) => {
                                const faite = estTermine || duree !== undefined;
                                return (
                                    <div
                                        key={key}
                                        className={`sy-step${faite ? ' is-done' : ' is-pending'}`}
                                        title={key}
                                    >
                                        <span className="sy-step-dot" aria-hidden="true" />
                                        <span className="sy-step-label">{label}</span>
                                        <span className="sy-step-duration">{formatDuree(duree)}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            ) : null}

            <div className="ev-surface">
                <aside className={railOuvert ? 'ev-rail' : 'ev-rail is-collapsed'}>
                    <div className="ev-rail-head">
                        <span className="ev-rail-title">Filtres</span>
                        <button
                            type="button"
                            className="ev-rail-toggle"
                            onClick={() => setRailOuvert((ouvert) => !ouvert)}
                            aria-label={railOuvert ? 'Replier les filtres' : 'Déplier les filtres'}
                        >
                            {railOuvert ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                        </button>
                    </div>

                    {railOuvert ? (
                        <div className="ev-rail-body">
                            <div className="ev-field">
                                <span className="ev-label">Statut</span>
                                <SelectClair
                                    value={statut}
                                    onChange={setStatut}
                                    placeholder="Tous les statuts"
                                    options={[{ value: '', label: 'Tous les statuts' }, ...statuts]}
                                />
                            </div>

                            <div className="ev-field">
                                <span className="ev-label">Date début</span>
                                <input
                                    type="date"
                                    className="ev-input"
                                    value={date_debut}
                                    max={date_fin || undefined}
                                    onChange={(e) => setDateDebut(e.target.value)}
                                />
                            </div>

                            <div className="ev-field">
                                <span className="ev-label">Date fin</span>
                                <input
                                    type="date"
                                    className="ev-input"
                                    value={date_fin}
                                    min={date_debut || undefined}
                                    onChange={(e) => setDateFin(e.target.value)}
                                />
                            </div>

                            <div className="ev-actions">
                                <button type="button" className="ev-btn ev-btn--primary" onClick={filtrer}>
                                    Filtrer
                                </button>
                                <button type="button" className="ev-btn ev-btn--ghost" onClick={resetFilter}>
                                    Réinitialiser
                                </button>
                            </div>
                        </div>
                    ) : null}
                </aside>

                <div className="ev-main">
                    <div className="ev-toolbar">
                        <span className="ev-label">
                            {NF.format(total)} synchronisation{total > 1 ? 's' : ''}
                        </span>
                        <div className="ev-toolbar-right">
                            <label className="ev-pagesize">
                                Par page
                                <div className="ev-pagesize-dd">
                                    <SelectClair
                                        value={showAll ? 'all' : pageSize}
                                        options={[
                                            { value: 5, label: '5' },
                                            { value: 10, label: '10' },
                                            { value: 'all', label: 'Tout' },
                                        ]}
                                        onChange={(valeur) => {
                                            if (valeur === 'all') {
                                                setShowAll(true);
                                                setCurrentPage(1);
                                            } else {
                                                setShowAll(false);
                                                setPageSize(Number(valeur));
                                                setCurrentPage(1);
                                            }
                                        }}
                                    />
                                </div>
                            </label>
                        </div>
                    </div>

                    {error ? (
                        <p className="ev-error">Impossible de charger les synchronisations.</p>
                    ) : loading && liste.length === 0 ? (
                        <TableSkeleton rows={6} />
                    ) : liste.length === 0 ? (
                        <EmptyState
                            icon={RefreshCw}
                            title="Aucune synchronisation"
                            subtitle={filtresActifs
                                ? 'Aucun résultat pour ces filtres.'
                                : 'Aucune synchronisation n’a encore été enregistrée.'}
                        />
                    ) : (
                        <GenericTable columns={colonnes} data={liste} />
                    )}

                    <div className="ev-foot">
                        <button
                            type="button"
                            className="ev-pill"
                            disabled={currentPage <= 1}
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        >
                            Précédent
                        </button>
                        <span>{currentPage} / {totalPages || 1}</span>
                        <button
                            type="button"
                            className="ev-pill"
                            disabled={currentPage >= totalPages || loading}
                            onClick={() => setCurrentPage((p) => p + 1)}
                        >
                            Suivant
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SynchronisationListe;