import { useCallback, useEffect, useRef, useState } from "react";
import { Laptop, Network, User, Users, X, Copy, Check, ChevronLeft, Building2, Server, Search } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import Pagination from "../../components/Pagination";
import DeviceListSkeleton from "../../components/skeletons/DeviceListSkeleton";
import usePaginatedData from "../../hooks/usePaginatedData";
import useDebounce from "../../hooks/useDebounce";
import '../../css/liste.css';
import StatutDropdown from "../component/StatutDropdown";
import ResetFiltreButton from "../component/ResetFiltreButton";
import { getListeStatut, getModeles } from "../../fonction/deviceFonction";
import '../../css/filiale.css';
import { getDevicesByFiliale, getListeFiliale, getFilialeStats } from "../../fonction/filialeFonction";
import { getListeUtilisateurRecent } from "../../fonction/userFonction";
import { getBadgeClass } from "../../fonction/deviceFonction";
import UtilisateurDropDown from "../component/UtilisateurDropDown";
import { copyToClipboard } from "../../fonction/utils/util";

function ListeDeviceFiliale() {
    const { id_filiale } = useParams();
    const navigate = useNavigate();
    const [listeStatuts, setListeStatuts] = useState([]);
    const [statut, setStatut] = useState("");
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 300);
    const [modeles, setModeles] = useState([]);
    const [modele, setModele] = useState("");
    const [filialeInfo, setFilialeInfo] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [activeCount, setActiveCount] = useState(0);
    const [filialeTotal, setFilialeTotal] = useState(0);
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [copiedSN, setCopiedSN] = useState(null);

    const [listeUtilisateurRecent, setListeUtilisateurRecent] = useState([]);
    const [utilisateurRecent, setUtilisateurRecent] = useState("");

    const fetchDevices = useCallback(
        (params) => getDevicesByFiliale(id_filiale, params),
        [id_filiale]
    );

    const { items: devices, total, totalPages, loading, firstLoadDone } = usePaginatedData(
        fetchDevices,
        showAll ? 1 : currentPage,
        showAll ? 10000 : pageSize,
        {
            id_statut: statut || undefined,
            modele: modele || undefined,
            recherche: debouncedSearch || undefined,
            utilisateur_recent: utilisateurRecent || undefined
        }
    );

    const getStatut = async () => {
        try {
            const data = await getListeStatut();
            setListeStatuts(data || []);
        } catch (e) {
            console.log(e);
        }
    };


    const getUtilisateurRecent = async () => {
        try {
            const data = await getListeUtilisateurRecent();
            setListeUtilisateurRecent(data);
        } catch (e) {
            console.log(e)
        }
    };

    const filtresCharges = useRef(false);
    useEffect(() => {
        if (!firstLoadDone || filtresCharges.current) return;
        filtresCharges.current = true;
        getStatut();
        const chargerModeles = async () => {
            const data = await getModeles();
            setModeles(data);
        };
        chargerModeles();
        getUtilisateurRecent();
    }, [firstLoadDone]);

    const filtresActifs = statut !== "" || search !== "" || modele !== ""|| utilisateurRecent!="";

    const reinitialiserFiltres = () => {
        setUtilisateurRecent("");
        setStatut("");
        setSearch("");
        setModele("");
        setCurrentPage(1);
    };

    const handleCopySN = async (serialNumber) => {
        if (!serialNumber) return;
        const ok = await copyToClipboard(serialNumber);
        if (!ok) return;
        setCopiedSN(serialNumber);
        setTimeout(() => setCopiedSN(null), 2000);
    };

    const chargerInfos = async () => {
        try {
            const [filiales, stats] = await Promise.all([
                getListeFiliale(),
                getFilialeStats(id_filiale),
            ]);
            if (filiales) {
                const current = filiales.find(f => f.id === parseInt(id_filiale));
                if (current) setFilialeInfo(current);
            }
            setActiveCount(stats?.actifs || 0);
            setFilialeTotal(stats?.total || 0);
        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        chargerInfos();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id_filiale]);

    // Revenir à la page 1 quand le filtre change
    useEffect(() => {
        setCurrentPage(1);
    }, [statut, search, modele]);

    const otherCount = filialeTotal - activeCount;

    return (
        <>
        <div className="space-y-8">

                    {/* Breadcrumb */}
                    <div className="breadcrumb-container">
                        <button className="breadcrumb-back-btn" onClick={() => navigate('/filiale')}>
                            <ChevronLeft className="w-3.5 h-3.5" />
                            Filiales
                        </button>
                        <span className="breadcrumb-separator">/</span>
                        <div className="breadcrumb-current" title={filialeInfo ? filialeInfo.org_unit_path : ''}>
                            <Building2 className="w-3.5 h-3.5" />
                            {filialeInfo ? (
                                <span className="truncate max-w-[200px]">
                                    {filialeInfo.org_unit_path.split('/').pop() || filialeInfo.org_unit_path}
                                </span>
                            ) : (
                                `Filiale #${id_filiale}`
                            )}
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="stats stats-container glass-panel">
                        <div className="stat place-items-center">
                            <div className="stat-title text-zinc-400">Total Devices</div>
                            <div className="stat-value neon-text-cyan text-4xl">{filialeTotal}</div>
                            <div className="stat-desc text-zinc-500 flex items-center gap-1 mt-1">
                                <Server className="w-3 h-3 text-emerald-500" /> Dans cette filiale
                            </div>
                        </div>
                        <div className="stat place-items-center border-t md:border-t-0 md:border-l border-white/5">
                            <div className="stat-title text-zinc-400">Actifs</div>
                            <div className="stat-value text-emerald-400 text-4xl">{activeCount}</div>
                            <div className="stat-desc text-zinc-500">État ACTIVE</div>
                        </div>
                        <div className="stat place-items-center border-t md:border-t-0 md:border-l border-white/5">
                            <div className="stat-title text-zinc-400">Autres états</div>
                            <div className="stat-value text-purple-400 text-4xl">{otherCount}</div>
                            <div className="stat-desc text-zinc-500">Inactifs / Autres</div>
                        </div>
                    </div>


                    <div className="glass-panel rounded-2xl p-5 relative z-50">
                        <div className="relative max-w-md mb-4">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                            <input
                                type="text"
                                placeholder="Rechercher par numéro de série…"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900/60 border border-white/10 text-zinc-200 text-sm placeholder-zinc-500 focus:outline-none focus:border-cyan-400/50"
                            />
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="text-[10px] text-zinc-500 uppercase font-semibold tracking-wider">Statut :</span>
                            <StatutDropdown
                                listeStatuts={listeStatuts}
                                statut={statut}
                                setStatut={setStatut}
                            />

                            <span className="text-[10px] text-zinc-500 uppercase font-semibold tracking-wider ml-2">Modèle :</span>
                            <StatutDropdown
                                listeStatuts={modeles.map(m => ({ nom: m }))}
                                statut={modele}
                                setStatut={setModele}
                                labelTous="Tous les modèles"
                            />

                            <span className="text-[10px] text-zinc-500 uppercase font-semibold tracking-wider ml-2">Utilisateur récent :</span>
                            <UtilisateurDropDown
                                listeUtilisateurRecent={listeUtilisateurRecent}
                                utilisateurRecent={utilisateurRecent}
                                setUtilisateurRecent={setUtilisateurRecent}
                            />

                            <ResetFiltreButton actif={filtresActifs} onClick={reinitialiserFiltres} />
                        </div>
                    </div>

                    <div>
                        <div className="section-header">
                            <h2 className="section-title">Devices de la filiale</h2>
                            <span className="section-count">{total} device(s)</span>
                        </div>

                        {loading && devices.length === 0 ? (
                            <DeviceListSkeleton />
                        ) : devices.length === 0 ? (
                            <div className="empty-state">
                                <Laptop className="empty-state-icon" />
                                <p className="empty-state-title">Aucun device trouvé dans cette filiale.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {devices.map((d) => (
                                    <div key={d.id || d.serial_number} className="device-card">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-2.5 bg-white/5 rounded-xl text-zinc-300">
                                                <Laptop className="w-5 h-5" />
                                            </div>
                                            <span className="text-zinc-500 text-xs flex items-center gap-1">
                                                <Users className="w-3.5 h-3.5 text-cyan-400" /> Device #{d.id}
                                            </span>
                                            <span className={`status-badge ${getBadgeClass(d.id_status != null ? d.id_status : d.status)}`}>
                                                {d.status || 'N/A'}
                                            </span>
                                        </div>

                                        <div className="card-title text-base text-zinc-100 mb-1 line-clamp-1" title={d.modele}>
                                            {d.modele || 'Unknown Model'}
                                        </div>
                                        <div className="text-xs text-zinc-500 font-mono mb-4 flex items-center gap-1">
                                            <Network className="w-3 h-3" /> {d.ip_adress || 'N/A'}
                                        </div>

                                        <div className="flex flex-col gap-2 mt-auto text-xs text-zinc-400">
                                            <div className="flex justify-between items-center">
                                                <span>S/N</span>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-zinc-300 font-mono">{d.serial_number}</span>
                                                    <button
                                                        onClick={() => handleCopySN(d.serial_number)}
                                                        className="copy-btn"
                                                        title="Copier le numéro de série"
                                                    >
                                                        {copiedSN === d.serial_number
                                                            ? <Check className="w-3.5 h-3.5 text-emerald-400" />
                                                            : <Copy className="w-3.5 h-3.5" />
                                                        }
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>OS Version</span>
                                                <span className="text-zinc-300">{d.chromeos_version || 'N/A'}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Chrome</span>
                                                <span className="text-zinc-300">{d.chrome_version || 'N/A'}</span>
                                            </div>
                                            <div className="flex justify-between mt-2 pt-2 border-t border-white/5">
                                                <span className="flex items-center gap-1">
                                                    <Network className="w-3 h-3" /> MAC
                                                </span>
                                                <span className="text-zinc-300 font-mono truncate max-w-[140px]">
                                                    {d.mac_adress || 'N/A'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between mt-2 pt-2 border-t border-white/5">
                                                <span className="flex items-center gap-1"><User className="w-3 h-3" /> Assigné</span>
                                                <span className="truncate max-w-[120px]" title={d.utilisateur_email || 'Non renseigné'}>{d.utilisateur_email || 'Non renseigné'}</span>
                                            </div>
                                            <div className="flex justify-between mt-2 pt-2 border-t border-white/5">
                                                <span className="flex items-center gap-1"><Users className="w-3 h-3 text-cyan-400" /> Récents</span>
                                                <span className="text-cyan-400 truncate max-w-[150px]" title={d.utilisateurs_recents?.length > 0 ? d.utilisateurs_recents.join(", ") : 'Aucun utilisateur récent (non remonté par Google)'}>
                                                    {d.utilisateurs_recents?.length > 0 ? d.utilisateurs_recents.join(", ") : 'Aucun'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5 gap-2">
                                                <button
                                                    onClick={() => setSelectedDevice(d)}
                                                    className="px-3 py-1.5 text-xs font-semibold text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 hover:border-cyan-500/50 rounded-xl transition-all flex items-center gap-1 cursor-pointer shadow-sm"
                                                >
                                                    Voir utilisateur récents 
                                                </button>
                                                <button
                                                    onClick={() => navigate(`/device/${d.id || d.id_device}`)}
                                                    className="px-2.5 py-1.5 text-xs font-semibold text-zinc-300 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                                >
                                                    Voir détails
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <Pagination
                        page={currentPage}
                        pageSize={pageSize}
                        totalPages={totalPages}
                        total={total}
                        loading={loading}
                        showAll={showAll}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={(size) => {
                            if (size === 'all') {
                                setShowAll(true);
                                setCurrentPage(1);
                            } else {
                                setShowAll(false);
                                setPageSize(size);
                                setCurrentPage(1);
                            }
                        }}
                    />
                </div>

            {selectedDevice && (
                <div className="modal-overlay" onClick={() => setSelectedDevice(null)}>
                    <div className="modal-content">
                        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-zinc-900/60">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                                    <Users className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold text-zinc-100">
                                        Historique des Utilisateurs Récents
                                    </h3>
                                    <p className="text-xs text-zinc-400 mt-0.5">
                                        {selectedDevice.modele || 'Device'} <span className="text-zinc-500 font-mono">({selectedDevice.serial_number})</span>
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedDevice(null)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-5 space-y-2.5 max-h-[60vh] overflow-y-auto">
                            {selectedDevice.utilisateurs_recents && selectedDevice.utilisateurs_recents.length > 0 ? (
                                selectedDevice.utilisateurs_recents.map((u, index) => {
                                    const userEmail = typeof u === 'string' ? u : (u.email || u.userEmail || 'Inconnu');
                                    const isLatest = index === selectedDevice.utilisateurs_recents.length - 1;
                                    return (
                                        <div key={index} className="user-item">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-lg ${isLatest ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-white/5 text-zinc-400'}`}>
                                                    <User className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-medium text-zinc-200">{userEmail}</p>
                                                    {isLatest && (
                                                        <span className="text-[10px] text-cyan-400 font-semibold uppercase tracking-wider">
                                                            Dernier connecté
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <span className="text-[11px] text-zinc-500 font-mono bg-zinc-900/60 px-2 py-0.5 rounded-md border border-white/5">
                                                #{index + 1}
                                            </span>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="text-center py-8 border border-dashed border-white/10 rounded-xl bg-white/[0.01]">
                                    <User className="w-8 h-8 text-zinc-600 mx-auto mb-2 opacity-50" />
                                    <p className="text-xs text-zinc-400">Aucun utilisateur récent enregistré pour ce périphérique.</p>
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-white/10 bg-zinc-900/60 flex justify-end">
                            <button
                                onClick={() => setSelectedDevice(null)}
                                className="px-4 py-2 text-xs font-semibold rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-500/50 transition-all cursor-pointer shadow-md"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default ListeDeviceFiliale;
