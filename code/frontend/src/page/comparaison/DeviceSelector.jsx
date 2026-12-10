import { useEffect, useState } from "react";
import {
    Building2,
    ChevronLeft,
    ChevronRight,
    Laptop,
    Mail,
    Search,
} from "lucide-react";
import EmptyState from "../../components/EmptyState";
import SelectClair from "../component/SelectClair";
import FilialeDropdown from "../component/FilialeDropdown";
import usePaginatedData from "../../hooks/usePaginatedData";
import { getListeDevice, getModeles } from "../../fonction/deviceFonction";
import { getListeFiliale } from "../../fonction/filialeFonction";

function DeviceSelector({ maxSelection = 1, selection = [], onSelectionChange }) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [railOuvert, setRailOuvert] = useState(true);

    const [serial, setSerial] = useState("");
    const [email, setEmail] = useState("");
    const [modele, setModele] = useState("");
    const [filiale, setFiliale] = useState("");
    const [applique, setApplique] = useState({});

    const [modeles, setModeles] = useState([]);
    const [filiales, setFiliales] = useState([]);

    useEffect(() => {
        let alive = true;
        Promise.all([getModeles(), getListeFiliale()]).then(([listeModeles, listeFiliales]) => {
            if (!alive) return;
            setModeles(Array.isArray(listeModeles) ? listeModeles : []);
            setFiliales(Array.isArray(listeFiliales) ? listeFiliales : []);
        });
        return () => {
            alive = false;
        };
    }, []);

    const { items: devices, total, totalPages, loading, error } = usePaginatedData(
        getListeDevice,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        applique
    );

    const estSelectionne = (device) => selection.some((item) => item.id === device.id);
    const complet = selection.length >= maxSelection;
    const verrouille = (device) => complet && !estSelectionne(device) && maxSelection !== 1;

    const toggle = (device) => {
        if (estSelectionne(device)) {
            onSelectionChange(selection.filter((item) => item.id !== device.id));
            return;
        }
        if (complet) {
            if (maxSelection === 1) onSelectionChange([device]);
            return;
        }
        onSelectionChange([...selection, device]);
    };

    const appliquer = () => {
        setApplique({
            recherche: serial.trim() || undefined,
            utilisateur_recent: email.trim() || undefined,
            modele: modele || undefined,
            filiale: filiale || undefined,
        });
        setPage(1);
    };

    const reinitialiser = () => {
        setSerial("");
        setEmail("");
        setModele("");
        setFiliale("");
        setApplique({});
        setPage(1);
    };

    const changerTaille = (size) => {
        if (size === "all") {
            setShowAll(true);
        } else {
            setShowAll(false);
            setPageSize(size);
        }
        setPage(1);
    };

    const modeleOptions = [
        { value: "", label: "Tous les modèles" },
        ...modeles.map((item) => ({ value: item, label: item })),
    ];

    const erreur = error
        ? (error?.response?.data?.error || error?.response?.data?.detail || "Impossible de charger les appareils.")
        : "";

    return (
        <div className="ev-surface cmps-list">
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
                            <span className="ev-label ev-label--ico"><Search size={11} /> N° de série</span>
                            <input
                                className="ev-input"
                                value={serial}
                                onChange={(e) => setSerial(e.target.value)}
                                placeholder="Rechercher un numéro de série…"
                            />
                        </div>

                        <div className="ev-field">
                            <span className="ev-label ev-label--ico"><Mail size={11} /> Email utilisateur récent</span>
                            <input
                                className="ev-input"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Rechercher par email…"
                            />
                        </div>

                        <div className="ev-field">
                            <span className="ev-label ev-label--ico"><Laptop size={11} /> Modèle</span>
                            <SelectClair
                                value={modele}
                                options={modeleOptions}
                                onChange={setModele}
                                placeholder="Tous les modèles"
                            />
                        </div>

                        <div className="ev-field">
                            <span className="ev-label ev-label--ico"><Building2 size={11} /> Filiale</span>
                            <FilialeDropdown
                                listeFiliales={filiales}
                                filiale={filiale}
                                setFiliale={setFiliale}
                            />
                        </div>

                        <div className="ev-actions">
                            <button type="button" className="ev-btn ev-btn--primary" onClick={appliquer}>
                                Filtrer
                            </button>
                            <button type="button" className="ev-btn ev-btn--ghost" onClick={reinitialiser}>
                                Réinitialiser
                            </button>
                        </div>
                    </div>
                ) : null}
            </aside>

            <div className="ev-main">
                <div className="ev-toolbar ad-toolbar cmps-toolbar">
                    <span className="ev-label">
                        {total || 0} appareil(s) · {selection.length}/{maxSelection} sélectionné(s)
                    </span>
                    <div className="ad-toolbar-right">
                        <label className="ev-pagesize">
                            Par page
                            <div className="ev-pagesize-dd">
                                <SelectClair
                                    value={showAll ? "all" : pageSize}
                                    options={[
                                        { value: 10, label: "10" },
                                        { value: 5, label: "5" },
                                        { value: "all", label: "Voir tout" },
                                    ]}
                                    onChange={changerTaille}
                                />
                            </div>
                        </label>
                    </div>
                </div>

                {erreur ? <p className="ev-error">{erreur}</p> : null}

                {loading && devices.length === 0 ? (
                    <p className="ad-loading">Chargement des appareils…</p>
                ) : devices.length === 0 ? (
                    <EmptyState
                        icon={Laptop}
                        title="Aucun appareil trouvé"
                        subtitle="Modifiez les filtres ou la recherche par numéro de série."
                    />
                ) : (
                    <div className="ad-table-wrap">
                        <table className="ad-table">
                            <thead>
                                <tr>
                                    <th className="ad-check-cell" aria-label="Sélection" />
                                    <th>Modèle</th>
                                    <th>N° série</th>
                                    <th>OS version</th>
                                    <th>Filiale</th>
                                </tr>
                            </thead>
                            <tbody>
                                {devices.map((device) => (
                                    <tr
                                        key={device.id}
                                        className={estSelectionne(device) ? "cmps-row-selected" : ""}
                                    >
                                        <td className="ad-check-cell">
                                            <input
                                                type="checkbox"
                                                className="ad-checkbox"
                                                checked={estSelectionne(device)}
                                                disabled={verrouille(device)}
                                                onChange={() => toggle(device)}
                                                aria-label={`Sélectionner ${device.serial_number || "l’appareil"}`}
                                            />
                                        </td>
                                        <td>
                                            <span className="cmps-model">{device.modele || "—"}</span>
                                        </td>
                                        <td>
                                            <strong className="ad-mono">{device.serial_number || "—"}</strong>
                                        </td>
                                        <td>
                                            <span className="ad-mono">{device.chromeos_version || "—"}</span>
                                        </td>
                                        <td>
                                            <span className="cmps-filiale">{device.filiale || "—"}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="ev-foot">
                    <button
                        type="button"
                        className="ev-pill"
                        disabled={page <= 1 || showAll}
                        onClick={() => setPage((value) => Math.max(1, value - 1))}
                    >
                        Précédent
                    </button>
                    <span>{page} / {totalPages || 1}</span>
                    <button
                        type="button"
                        className="ev-pill"
                        disabled={page >= totalPages || showAll}
                        onClick={() => setPage((value) => value + 1)}
                    >
                        Suivant
                    </button>
                </div>
            </div>
        </div>
    );
}

export default DeviceSelector;
