import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import BackofficeNavbar from "./BackofficeNavbar";
import "../css/navbar.css";
import "../css/events.css";

function PrivateLayout() {
    const location = useLocation();
    const pleinePage =
        ["/dashboard", "/liste/event", "/event/resolue/liste", "/filiale", "/entreprise/utilisateurs", "/liste/device", "/imprimantes", "/liste/seuil", "/liste/seuil/archive", "/liste/configuration", "/liste/configuration/archive", "/liste/statut", "/alerte/device", "/alerte/device/resolue", "/liste/utilisateur", "/liste/utilisateur/archive", "/profil/update", "/comparaison/liste", "/comparaison/single", "/comparaison/double", "/liste/synchronisation"].includes(location.pathname) ||
        /^\/comparaison\/detail\/[^/]+/.test(location.pathname) ||
        /^\/liste\/synchronisation\/[^/]+/.test(location.pathname) ||
        /^\/device\/[^/]+/.test(location.pathname) ||
        /^\/imprimante\/[^/]+/.test(location.pathname) ||
        /^\/(creer|update)\/(seuil|configuration|statut)(\/|$)/.test(location.pathname) ||
        /^\/filiale\/[^/]+\/devices$/.test(location.pathname) ||
        /^\/event\/resolue\//.test(location.pathname) || /^\/event\/(?!resolue)/.test(location.pathname);

    const backoffice = /^\/(liste\/(synchronisation|configuration|seuil|statut|utilisateur)|creer\/(seuil|configuration)|update\/(seuil|configuration|statut))(\/|$)/.test(location.pathname);

    return (
        <div className="device-layout sfi-shell">
            <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
                {backoffice ? <BackofficeNavbar /> : <Navbar />}
                <div className={`flex-1 overflow-y-auto ${pleinePage ? "" : "p-6 lg:p-8"}`}>
                    <Outlet />
                </div>
            </div>
        </div>
    );
}

export default PrivateLayout;
