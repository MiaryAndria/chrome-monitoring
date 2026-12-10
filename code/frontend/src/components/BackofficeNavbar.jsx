import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
    Activity,
    Archive,
    ArrowLeft,
    ChevronDown,
    CirclePlus,
    Gauge,
    List,
    RefreshCw,
    Settings,
    Tags,
    Users,
} from "lucide-react";

const CONFIG_ITEMS = [
    { path: "/liste/configuration", label: "Liste configuration", icon: List, end: true },
    { path: "/creer/configuration", label: "Créer configuration", icon: CirclePlus },
    { path: "/liste/configuration/archive", label: "Archive configuration", icon: Archive },
];

const SEUIL_ITEMS = [
    { path: "/liste/seuil", label: "Liste seuil", icon: List, end: true },
    { path: "/creer/seuil", label: "Créer seuil", icon: CirclePlus },
    { path: "/liste/seuil/archive", label: "Archive seuil", icon: Archive },
];

const LINK_ITEMS = [
    {
        path: "/liste/statut",
        label: "Statut",
        icon: Tags,
        paths: ["/liste/statut", "/update/statut"],
    },
    {
        path: "/liste/utilisateur",
        label: "Utilisateurs",
        icon: Users,
        paths: ["/liste/utilisateur"],
    },
];

const CONFIG_PATHS = ["/liste/configuration", "/creer/configuration", "/update/configuration"];
const SEUIL_PATHS = ["/liste/seuil", "/creer/seuil", "/update/seuil"];

function BoDropdown({ label, icon: Icon, items, active, open, onToggle, onClose }) {
    return (
        <div className="relative nav-dropdown">
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={open}
                aria-haspopup="true"
                className={`topnav-link${active ? " topnav-link-active" : ""}${open ? " is-open" : ""}`}
            >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
                <ChevronDown className={`w-3 h-3 nav-caret${open ? " is-open" : ""}`} />
            </button>

            {open ? (
                <div className="config-dropdown bo-dropdown">
                    {items.map((item) => {
                        const ItemIcon = item.icon;
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                onClick={onClose}
                                className={({ isActive }) => isActive
                                    ? "config-dropdown-item is-active"
                                    : "config-dropdown-item"}
                            >
                                <ItemIcon className="nav-dd-icon" />
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}
                </div>
            ) : null}
        </div>
    );
}

function BackofficeNavbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [openMenu, setOpenMenu] = useState(null);
    const navRef = useRef(null);

    useEffect(() => {
        const fermer = (e) => {
            if (navRef.current && !navRef.current.contains(e.target)) setOpenMenu(null);
        };
        const echap = (e) => {
            if (e.key === "Escape") setOpenMenu(null);
        };
        document.addEventListener("mousedown", fermer);
        document.addEventListener("keydown", echap);
        return () => {
            document.removeEventListener("mousedown", fermer);
            document.removeEventListener("keydown", echap);
        };
    }, []);

    const estActif = (paths) => paths.some((path) => (
        location.pathname === path || location.pathname.startsWith(`${path}/`)
    ));

    return (
        <div className="header-container glass-panel" ref={navRef}>
            <button type="button" onClick={() => navigate("/dashboard")} className="brand-button" title="Accueil">
                <span className="brand-logo">
                    <Activity className="w-5 h-5 text-[var(--sfi-teal-700)] animate-pulse" />
                </span>
                <span className="brand-title">GT</span>
                <span className="bo-pill">Backoffice</span>
            </button>

            <nav className="topnav flex-1 justify-center">
                <NavLink
                    to="/liste/synchronisation"
                    className={estActif(["/liste/synchronisation"]) ? "topnav-link topnav-link-active" : "topnav-link"}
                    onClick={() => setOpenMenu(null)}
                >
                    <RefreshCw className="w-4 h-4" />
                    <span>Synchronisation</span>
                </NavLink>

                <BoDropdown
                    label="Configuration"
                    icon={Settings}
                    items={CONFIG_ITEMS}
                    active={estActif(CONFIG_PATHS)}
                    open={openMenu === "config"}
                    onToggle={() => setOpenMenu((m) => (m === "config" ? null : "config"))}
                    onClose={() => setOpenMenu(null)}
                />

                <BoDropdown
                    label="Seuil"
                    icon={Gauge}
                    items={SEUIL_ITEMS}
                    active={estActif(SEUIL_PATHS)}
                    open={openMenu === "seuil"}
                    onToggle={() => setOpenMenu((m) => (m === "seuil" ? null : "seuil"))}
                    onClose={() => setOpenMenu(null)}
                />

                {LINK_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={estActif(item.paths) ? "topnav-link topnav-link-active" : "topnav-link"}
                            onClick={() => setOpenMenu(null)}
                        >
                            <Icon className="w-4 h-4" />
                            <span>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <button type="button" className="topnav-link bo-return" onClick={() => navigate("/dashboard")}>
                <ArrowLeft className="w-4 h-4" />
                <span>Retour application</span>
            </button>
        </div>
    );
}

export default BackofficeNavbar;
