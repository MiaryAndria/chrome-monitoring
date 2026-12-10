import { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
    Activity, Building2, Laptop, Printer, Bell, BarChart3,
    ChevronDown, LogOut, Copy, Check, Users, User, X,
    FileSpreadsheet, KeyRound, List, Columns2, GitCompareArrows,
    ArrowRight, BellRing, Inbox, LayoutDashboard
} from 'lucide-react';
import { Logout, GetMe } from "../fonction/userFonction";
import { getNombreAlerteNouvelle, getNouvellesAlertes } from '../fonction/alerteFonction';
import { exporterAppareilsExcel, exporterFilialesExcel, exporterImprimantesExcel } from '../fonction/exportFonction';
import { copyToClipboard, formatDate } from '../fonction/utils/util';


/** Date courte et lisible pour la liste d'alertes (ex. « 08/12/2026 19:45 »). */
function formatAlerteDate(valeur) {
    return formatDate(valeur) || '—';
}

/** Convertit un compteur renvoyé par l'API en nombre exploitable (ou null). */
function lireNombre(valeur) {
    if (valeur === null || valeur === undefined || valeur === '') return null;
    const n = Number(valeur);
    return Number.isFinite(n) ? n : null;
}

/** Menu déroulant générique de la barre de navigation. */
function NavDropdown({ label, triggerIcon: TriggerIcon, active, open, onToggle, onClose, items, className = '' }) {
    return (
        <div className={`relative nav-dropdown ${className}`.trim()}>
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={open}
                aria-haspopup="true"
                className={`topnav-link${active ? ' topnav-link-active' : ''}${open ? ' is-open' : ''}`}
            >
                <TriggerIcon className="w-4 h-4" />
                <span>{label}</span>
                <ChevronDown className="w-3 h-3 nav-dd-chevron" />
            </button>

            {open && (
                <div className="config-dropdown nav-dd">
                    {items.map((item) => {
                        const ItemIcon = item.icon;
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                onClick={onClose}
                                className={({ isActive }) => `config-dropdown-item${isActive ? ' is-active' : ''}`}
                            >
                                {ItemIcon ? <ItemIcon className="nav-dd-icon" /> : null}
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    // const [isLightMode, setIsLightMode] = useState(false);
    // Un seul menu ouvert à la fois : null | 'device' | 'config' | 'seuil' | 'utilisateur' | 'compare' | 'alerte'
    const [openMenu, setOpenMenu] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [progress, setProgress] = useState(0);
    const [progressStep, setProgressStep] = useState('');
    const progressTimer = useRef(null);
    const copyTimer = useRef(null);

    const demarrerProgression = () => {
        clearInterval(progressTimer.current);
        setProgress(0);
        progressTimer.current = setInterval(() => {
            setProgress((p) => {
                if (p >= 92) return p;
                const pas = p < 50 ? 3 : p < 75 ? 1.5 : 0.6;
                return Math.min(92, p + pas);
            });
        }, 220);
    };

    const arreterProgression = () => {
        clearInterval(progressTimer.current);
        progressTimer.current = null;
    };

    useEffect(() => () => clearInterval(progressTimer.current), []);
    const [alerteCount, setAlerteCount] = useState(0);
    const [alertes, setAlertes] = useState([]);
    const [copiedSN, setCopiedSN] = useState(null);
    const [me, setMe] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [modalChoix, setModalChoix] = useState(false);


    // useEffect(() => {
    //     const storedTheme = localStorage.getItem('theme');
    //     if (storedTheme === 'light') {
    //         setIsLightMode(true);
    //         applyTheme('light');
    //     } else {
    //         setIsLightMode(false);
    //         applyTheme('dark');
    //     }
    // }, []);

    // Bascule un menu : ouvre le demandé et ferme tous les autres
    const toggleMenu = (name) => {
        setOpenMenu((courant) => (courant === name ? null : name));
    };

    const [idsSelectionnes, setIdsSelectionnes] = useState([]);


    const handleCheckboxChange = (id) => {
        if (idsSelectionnes.includes(id)) {
            setIdsSelectionnes(idsSelectionnes.filter((x) => x !== id));
        } else {
            setIdsSelectionnes([...idsSelectionnes, id]);
        }
    };

    const choixExport = [
        { id: 1, label: 'Liste des appareils' },
        { id: 2, label: 'Appareils par filiale et leurs devices' },
        { id: 3, label: 'Liste des imprimantes' },
    ];


    // Accepte un id unique OU un tableau d'ids (export multiple)
    const exporterEnExcel = async (selection, onProgress) => {
        const ids = Array.isArray(selection) ? selection : [selection];
        const total = ids.length;
        let done = 0;
        onProgress?.(0, total);
        await Promise.all(ids.map(async (id) => {
            try {
                if (id === 1) await exporterAppareilsExcel();
                else if (id === 2) await exporterFilialesExcel();
                else if (id === 3) await exporterImprimantesExcel();
            } finally {
                done += 1;
                onProgress?.(done, total);
            }
        }));
    };

    const exporter = async (choix) => {
        setModalChoix(false);
        setIdsSelectionnes([]);
        setLoading(true);
        setProgressStep("Préparation de l'export…");
        setMessage("Exportation en cours...");
        demarrerProgression();
        try {
            await exporterEnExcel(choix, (done, total) => {
                setProgress((p) => Math.max(p, Math.round((done / total) * 100)));
                setProgressStep(`${done} / ${total} fichier${total > 1 ? "s" : ""} traité${done > 1 ? "s" : ""}`);
            });
            arreterProgression();
            setProgress(100);
            setProgressStep("Terminé");
            await new Promise((r) => setTimeout(r, 450));
        } catch (e) {
            console.log(e);
        } finally {
            arreterProgression();
            setLoading(false);
            setProgress(0);
            setProgressStep("");
            setMessage("");
        }
    };

    const toggleModal = () => {
        if (modalChoix === false) {
            setModalChoix(true)
        } else {
            setModalChoix(false)
        }
    };

    // Fermer le menu au clic extérieur (hors des zones .nav-dropdown)
    // useEffect(() => {
    //     const handleClickOutside = (e) => {
    //         if (!e.target.closest('.nav-dropdown')) {
    //             setOpenMenu(null);
    //         }
    //     };
    //     document.addEventListener('click', handleClickOutside);
    //     return () => document.removeEventListener('click', handleClickOutside);
    // }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (!e.target.closest('.nav-dropdown')) {
                setOpenMenu(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fermer les menus au clavier (Échap)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setOpenMenu(null);
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        const charger = async () => {
            const d = await getNombreAlerteNouvelle();
            const nombre = lireNombre(d?.nombre);
            if (nombre !== null) setAlerteCount(nombre);
        };
        charger();
        const timer = setInterval(charger, 60000);   // toutes les 60 s
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const chargerMoi = async () => {
            try {
                const u = await GetMe();
                setMe(u);
                setIsAdmin(u?.id_role === 1);
            } catch {
                setMe(null);
                setIsAdmin(false);
            }
        };
        chargerMoi();
    }, []);

    // const applyTheme = (theme) => {
    //     document.querySelectorAll('.device-layout').forEach(el => {
    //         el.setAttribute('data-theme', theme);
    //     });
    // };

    // const toggleTheme = () => {
    //     const newTheme = isLightMode ? 'dark' : 'light';
    //     setIsLightMode(!isLightMode);
    //     localStorage.setItem('theme', newTheme);
    //     applyTheme(newTheme);
    // };
    const voirTout = async () => {
        setOpenMenu(null);
        navigate('/alerte/device')
    }
    const handleLogout = async () => {
        await Logout();
        navigate("/login", { replace: true });
    };

    const basculerAlertes = async () => {
        const ouvert = openMenu !== 'alerte';
        setOpenMenu(ouvert ? 'alerte' : null);
        if (!ouvert) return;

        // On rafraîchit à la fois la liste et le compteur à l'ouverture.
        const [liste, nombre] = await Promise.all([
            getNouvellesAlertes(),
            getNombreAlerteNouvelle(),
        ]);
        setAlertes(Array.isArray(liste) ? liste : []);
        const nombreAlertes = lireNombre(nombre?.nombre);
        if (nombreAlertes !== null) setAlerteCount(nombreAlertes);
    };

    const handleCopySN = async (id,serialNumber) => {
        if (!serialNumber) return;
        const ok = await copyToClipboard(serialNumber);
        if (!ok) return;
        setCopiedSN(id);
        clearTimeout(copyTimer.current);
        copyTimer.current = setTimeout(() => setCopiedSN(null), 2000);
    };

    useEffect(() => () => clearTimeout(copyTimer.current), []);

    const navItems = [
        { path: '/liste/event', label: 'Événements', icon: Bell },
    ];

    const entrepriseItems = [
        { path: '/filiale', label: 'Filiale', icon: Building2 },
        { path: '/entreprise/utilisateurs', label: 'Utilisateur', icon: Users },
    ];

    const deviceItems = [
        { path: '/liste/device', label: 'Devices', icon: Laptop },
        { path: '/imprimantes', label: 'Imprimantes', icon: Printer },
    ];

    const compareItems = [
        { path: '/comparaison/liste', label: 'Liste comparaison', icon: List, end: true },
        { path: '/comparaison/single', label: 'Simple comparaison', icon: GitCompareArrows },
        { path: '/comparaison/double', label: 'Comparaison double', icon: Columns2 },
    ];

    const comparePaths = ['/comparaison/liste', '/comparaison/single', '/comparaison/double'];
    const devicePaths = ['/liste/device', '/imprimantes'];
    const compareActive = comparePaths.some((c) => location.pathname.startsWith(c))
    const deviceActive = devicePaths.some((d) => location.pathname.startsWith(d));
    const entrepriseActive = location.pathname.startsWith('/filiale') || location.pathname.startsWith('/entreprise');

    const nomUtilisateur = me?.nom || me?.email || 'Utilisateur';
    const initialeUtilisateur = nomUtilisateur.trim().charAt(0).toUpperCase() || 'U';
    const alerteCountAffiche = alerteCount > 99 ? '99+' : alerteCount;

    return (
        <>
            <div className="header-container glass-panel">
                <button onClick={() => navigate('/dashboard')} className="brand-button" title="Accueil">
                    <span className="brand-logo">
                        <Activity className="w-5 h-5 text-[var(--sfi-teal-700)] animate-pulse" />
                    </span>
                    <span className="brand-title">GT</span>
                </button>

                <nav className="topnav flex-1 justify-center">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => isActive ? 'topnav-link topnav-link-active' : 'topnav-link'}
                            >
                                <Icon className="w-4 h-4" />
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}

                    {/* Dropdown Entreprise */}
                    <NavDropdown
                        label="Entreprise"
                        triggerIcon={Building2}
                        active={entrepriseActive}
                        open={openMenu === 'entreprise'}
                        onToggle={() => toggleMenu('entreprise')}
                        onClose={() => setOpenMenu(null)}
                        items={entrepriseItems}
                    />

                    {/* Dropdown Matériel */}
                    <NavDropdown
                        label="Matériel"
                        triggerIcon={Laptop}
                        active={deviceActive}
                        open={openMenu === 'device'}
                        onToggle={() => toggleMenu('device')}
                        onClose={() => setOpenMenu(null)}
                        items={deviceItems}
                    />

                    {/* Dropdown Comparaison */}
                    <NavDropdown
                        label="Comparaison"
                        triggerIcon={BarChart3}
                        active={compareActive}
                        open={openMenu === 'compare'}
                        onToggle={() => toggleMenu('compare')}
                        onClose={() => setOpenMenu(null)}
                        items={compareItems}
                    />
                </nav>

                <div className="relative nav-dropdown nav-dropdown--icon">
                    <button
                        type="button"
                        onClick={basculerAlertes}
                        className={`topnav-link nav-bell${openMenu === 'alerte' ? ' is-open' : ''}`}
                        title="Alertes"
                        aria-label={alerteCount > 0 ? `Alertes : ${alerteCount} nouvelle${alerteCount > 1 ? 's' : ''}` : 'Alertes'}
                        aria-expanded={openMenu === 'alerte'}
                        aria-haspopup="true"
                    >
                        <Bell className="w-4 h-4" />
                        {alerteCount > 0 && (
                            <span className="nav-bell-badge" aria-hidden="true">{alerteCountAffiche}</span>
                        )}
                    </button>

                    {openMenu === 'alerte' && (
                        <div className="config-dropdown alerte-dropdown">
                            <div className="alerte-head">
                                <span className="alerte-head-icon">
                                    <BellRing className="w-4 h-4" />
                                </span>
                                <div className="alerte-head-text">
                                    <span className="alerte-head-title">Alertes</span>
                                    <span className="alerte-head-sub">
                                        {alerteCount > 0
                                            ? `${alerteCount} nouvelle${alerteCount > 1 ? 's' : ''} alerte${alerteCount > 1 ? 's' : ''}`
                                            : 'Aucune nouvelle alerte'}
                                    </span>
                                </div>
                                {alerteCount > 0 && (
                                    <span className="alerte-head-count">{alerteCountAffiche}</span>
                                )}
                            </div>

                            <div className="alerte-list">
                                {alertes.length === 0 ? (
                                    <div className="alerte-empty">
                                        <span className="alerte-empty-icon">
                                            <Inbox className="w-4 h-4" />
                                        </span>
                                        <strong>Aucune alerte active</strong>
                                        <span>Tout est sous contrôle.</span>
                                    </div>
                                ) : (
                                    alertes.map((a) => (
                                        <div key={a.id} className="alerte-item">
                                            <span className="alerte-dot" aria-hidden="true" />
                                            <div className="alerte-body">
                                                <div className="alerte-item-top">
                                                    <span className="alerte-serial" title={a.serial_number || 'Numéro de série inconnu'}>
                                                        {a.serial_number || 'N/A'}
                                                    </span>
                                                    <span className="alerte-type">
                                                        {a.type ? a.type.replace('ALERTE_', '') : 'ALERTE'}
                                                    </span>
                                                </div>
                                                <div className="alerte-meta">
                                                    <span className="alerte-user" title={a.utilisateur_recent || 'utilisateur inconnu'}>
                                                        {a.utilisateur_recent || 'utilisateur inconnu'}
                                                    </span>
                                                    <span className="alerte-sep" aria-hidden="true">·</span>
                                                    <span className="alerte-time">{formatAlerteDate(a.date)}</span>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleCopySN(a.id, a.serial_number)}
                                                disabled={!a.serial_number}
                                                className={`alerte-copy${copiedSN === a.id ? ' is-copied' : ''}`}
                                                title="Copier le numéro de série"
                                                aria-label="Copier le numéro de série"
                                            >
                                                {copiedSN === a.id
                                                    ? <Check className="w-3.5 h-3.5" />
                                                    : <Copy className="w-3.5 h-3.5" />}
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>

                            <button type="button" className="alerte-footer" onClick={voirTout}>
                                Voir toutes les alertes
                                <ArrowRight className="w-3 h-3" />
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative nav-dropdown nav-dropdown--icon">
                        <button
                            type="button"
                            onClick={() => toggleMenu('user')}
                            className={`topnav-link nav-icon-btn${openMenu === 'user' ? ' is-open' : ''}`}
                            title="Mon compte"
                            aria-label="Mon compte"
                            aria-expanded={openMenu === 'user'}
                            aria-haspopup="true"
                        >
                            <User className="w-4 h-4" />
                        </button>

                        {openMenu === 'user' && (
                            <div className="config-dropdown nav-dd nav-dd--user">
                                <div className="nav-dd-profile">
                                    <span className="nav-dd-avatar">{initialeUtilisateur}</span>
                                    <div className="nav-dd-profile-text">
                                        <span className="nav-dd-name">{nomUtilisateur}</span>
                                        {me?.email && <span className="nav-dd-mail">{me.email}</span>}
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => { setOpenMenu(null); toggleModal(); }}
                                    disabled={loading}
                                    className="config-dropdown-item"
                                >
                                    <FileSpreadsheet className="nav-dd-icon" />
                                    <span>Exporter des données</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => { setOpenMenu(null); navigate('/profil/update'); }}
                                    disabled={loading}
                                    className="config-dropdown-item"
                                >
                                    <KeyRound className="nav-dd-icon" />
                                    <span>Modifier compte</span>
                                </button>

                                <div className="nav-dd-footer-actions">
                                    {isAdmin && (
                                        <button
                                            type="button"
                                            onClick={() => { setOpenMenu(null); navigate('/backoffice'); }}
                                            className="config-dropdown-item nav-dd-backoffice"
                                        >
                                            <LayoutDashboard className="nav-dd-icon" />
                                            <span>Accéder backoffice</span>
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="config-dropdown-item config-dropdown-danger"
                                    >
                                        <LogOut className="nav-dd-icon" />
                                        <span>Déconnexion</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {modalChoix && (
                <div className="ex-overlay" onClick={toggleModal}>
                    <div className="ex-modal" onClick={(e) => e.stopPropagation()}>
                        <header className="ex-head">
                            <h2>Liste choix exportation</h2>
                            <button type="button" className="ex-close" onClick={toggleModal} aria-label="Fermer">
                                <X size={14} />
                            </button>
                        </header>

                        <div className="ex-body">
                            {choixExport.map((c) => (
                                <label key={c.id} className="ex-row">
                                    <input
                                        type="checkbox"
                                        className="ex-check"
                                        checked={idsSelectionnes.includes(c.id)}
                                        onChange={() => handleCheckboxChange(c.id)}
                                    />
                                    <span>{c.label}</span>
                                </label>
                            ))}
                        </div>

                        <footer className="ex-foot">
                            <button type="button" className="ev-btn ev-btn--ghost" onClick={toggleModal}>
                                Annuler
                            </button>
                            <button
                                type="button"
                                className="ev-btn ev-btn--primary"
                                onClick={() => exporter(idsSelectionnes)}
                                disabled={idsSelectionnes.length === 0}
                            >
                                Exporter
                            </button>
                        </footer>
                    </div>
                </div>
            )}

            {loading && (
                <div className="ex-overlay">
                    <div className="ex-progress">
                        <h3>{message}</h3>
                        <p>{progressStep || "Veuillez patienter…"}</p>
                        <div className="ex-bar">
                            <span style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
                        </div>
                        <strong className="ex-pct">{Math.round(progress)} %</strong>
                    </div>
                </div>
            )}
        </>
    );
}
