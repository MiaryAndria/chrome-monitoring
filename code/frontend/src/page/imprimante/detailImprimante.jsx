import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {ArrowLeft,ChevronRight,Download,Monitor,Printer,Users,} from "lucide-react";
import { getImprimanteDetail } from "../../fonction/imprimanteFonction";
import { getListeDevice } from "../../fonction/deviceFonction";
import { exportExcel, exportPdf, formatDate } from "../../fonction/utils/util";
import "../../css/device.css";
import "../../css/imprimante.css";

const get_cle_appareil = (device) => device?.device_id || device?.serial_number || "";

const appareil_correspond = (item, device) => Boolean(
    (device?.serial_number && item.serial_number === device.serial_number)
    || (device?.device_id && item.id_device === device.device_id)
);

const get_appareil_imprimante = async (device) => {
    const result = await getListeDevice({
        recherche: device?.serial_number || device?.device_id,
        page: 1,
        page_size: 5,
    });
    const appareils = result?.items || [];
    return appareils.find((item) => appareil_correspond(item, device)) || null;
};

function DetailImprimante() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [imprimante, setImprimante] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [openingDevice, setOpeningDevice] = useState("");
    const [deviceError, setDeviceError] = useState("");

    const get_detail_imprimante = async () => {
        setLoading(true);
        setError("");
        try {
            const result = await getImprimanteDetail(id);
            setImprimante(result);
        } catch (e) {
            console.error(e);
            setError(e?.response?.data?.error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        get_detail_imprimante();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const handleExport = async (format) => {
        try {
            setExporting(true);
            const exportFn = format === "pdf" ? exportPdf : exportExcel;
            await exportFn({ onglet: "imprimante", id });
            setExportOpen(false);
        } catch (e) {
            console.error(e);
        } finally {
            setExporting(false);
        }
    };

    const scrollTo = (elementId) => {
        document.getElementById(elementId)?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    };

    const ouvrir_appareil = async (device) => {
        if (openingDevice) return;
        setOpeningDevice(get_cle_appareil(device));
        setDeviceError("");
        try {
            const appareil = await get_appareil_imprimante(device);
            if (!appareil?.id) {
                setDeviceError("Appareil introuvable dans la liste des appareils.");
                return;
            }
            navigate(`/device/${appareil.id}`);
        } catch (e) {
            console.error(e);
            setDeviceError("Impossible d’ouvrir cet appareil.");
        } finally {
            setOpeningDevice("");
        }
    };

    if (loading) {
        return (
            <div className="device-detail dv-printer-page">
                <div className="dv-section-loading">Chargement de l’imprimante…</div>
            </div>
        );
    }

    if (error || !imprimante) {
        return (
            <div className="device-detail dv-printer-page">
                <div className="dv-printer-error">
                    <Printer size={28} />
                    <p>{error || "Imprimante introuvable."}</p>
                    <button
                        type="button"
                        className="dv-placeholder-btn"
                        onClick={() => navigate("/imprimantes")}
                    >
                        Retour à la liste
                    </button>
                </div>
            </div>
        );
    }

    const devices = imprimante.device || [];
    const users = imprimante.user || [];
    const lastDetection = devices
        .map((device) => device.derniere_detection)
        .filter(Boolean)
        .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] || null;

    return (
        <div className="device-detail dv-printer-page">
            <div className="dv-bento">
                <div className="dv-bento-head">
                    <button
                        type="button"
                        className="dv-back"
                        onClick={() => navigate("/imprimantes")}
                        aria-label="Retour à la liste des imprimantes"
                    >
                        <ArrowLeft size={16} />
                    </button>
                    <div className="dv-bento-head-text">
                        <h1 className="dv-bento-title">{imprimante.nom || "Imprimante"}</h1>
                        <p className="dv-bento-sub">
                            {imprimante.vendor || "Fabricant inconnu"} · VID{" "}
                            <span className="dv-mono">{imprimante.vid ?? "—"}</span> · PID{" "}
                            <span className="dv-mono">{imprimante.pid ?? "—"}</span>
                        </p>
                    </div>
                    <span className="dv-hub-status is-neutral">Imprimante</span>
                </div>

                <div className="dv-bento-body">
                    <aside className="dv-bento-left">
                        <section className="dv-block">
                            <h2 className="dv-block-title">Imprimante</h2>
                            <dl className="dv-rows">
                                <div className="dv-row">
                                    <dt>Fabricant</dt>
                                    <dd>{imprimante.vendor || "—"}</dd>
                                </div>
                                <div className="dv-row">
                                    <dt>Modèle / Nom</dt>
                                    <dd title={imprimante.nom || "—"}>{imprimante.nom || "—"}</dd>
                                </div>
                                <div className="dv-row">
                                    <dt>VID</dt>
                                    <dd className="dv-mono">{imprimante.vid ?? "—"}</dd>
                                </div>
                                <div className="dv-row">
                                    <dt>PID</dt>
                                    <dd className="dv-mono">{imprimante.pid ?? "—"}</dd>
                                </div>
                            </dl>
                        </section>

                        <section className="dv-block">
                            <h2 className="dv-block-title">Associations</h2>
                            <dl className="dv-rows">
                                <div className="dv-row">
                                    <dt>Appareils</dt>
                                    <dd className="dv-mono">{devices.length}</dd>
                                </div>
                                <div className="dv-row">
                                    <dt>Utilisateurs</dt>
                                    <dd className="dv-mono">{users.length}</dd>
                                </div>
                                <div className="dv-row">
                                    <dt>Dernière détection</dt>
                                    <dd className="dv-mono">{formatDate(lastDetection) || "—"}</dd>
                                </div>
                            </dl>
                        </section>

                        <div className="dv-export">
                            <button
                                type="button"
                                className="dv-export-btn"
                                onClick={() => setExportOpen((ouvert) => !ouvert)}
                                disabled={exporting}
                            >
                                <Download size={14} />
                                {exporting ? "Export en cours…" : "Exporter données"}
                            </button>
                            {exportOpen ? (
                                <div className="dv-export-panel">
                                    <button
                                        type="button"
                                        onClick={() => handleExport("pdf")}
                                        disabled={exporting}
                                    >
                                        PDF
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleExport("excel")}
                                        disabled={exporting}
                                    >
                                        Excel
                                    </button>
                                </div>
                            ) : null}
                        </div>
                    </aside>

                    <div className="dv-printer-cards">
                        <button
                            type="button"
                            className="dv-cell"
                            onClick={() => scrollTo("pr-devices")}
                        >
                            <span className="dv-cell-label">Appareils</span>
                            <span className="dv-cell-main">
                                <span className="dv-cell-value">{devices.length}</span>
                                <span className="dv-cell-unit">associé(s)</span>
                            </span>
                            <span className="dv-cell-sub">Voir la liste des appareils</span>
                            <ChevronRight size={14} className="dv-cell-chevron" />
                        </button>

                        <button
                            type="button"
                            className="dv-cell"
                            onClick={() => scrollTo("pr-users")}
                        >
                            <span className="dv-cell-label">Utilisateurs</span>
                            <span className="dv-cell-main">
                                <span className="dv-cell-value">{users.length}</span>
                                <span className="dv-cell-unit">associé(s)</span>
                            </span>
                            <span className="dv-cell-sub">Voir la liste des utilisateurs</span>
                            <ChevronRight size={14} className="dv-cell-chevron" />
                        </button>

                        <div className="dv-cell is-static">
                            <span className="dv-cell-label">VID</span>
                            <span className="dv-cell-main">
                                <span className="dv-cell-value">{imprimante.vid ?? "—"}</span>
                            </span>
                            <span className="dv-cell-sub">Identifiant fournisseur</span>
                        </div>

                        <div className="dv-cell is-static">
                            <span className="dv-cell-label">PID</span>
                            <span className="dv-cell-main">
                                <span className="dv-cell-value">{imprimante.pid ?? "—"}</span>
                            </span>
                            <span className="dv-cell-sub">Identifiant produit</span>
                        </div>
                    </div>
                </div>

                <div className="dv-printer-related">
                    <section className="dv-panel" id="pr-devices">
                        <div className="dv-panel-head">
                            <span className="dv-panel-title">
                                <Monitor size={12} /> Appareils associés
                            </span>
                            <span className="dv-panel-meta">{devices.length}</span>
                        </div>
                        {devices.length ? (
                            <div className="pr-table-wrap">
                                <table className="pr-table">
                                    <thead>
                                        <tr>
                                            <th>Modèle</th>
                                            <th>N° série</th>
                                            <th>IP</th>
                                            <th>Dernière détection</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {devices.map((device) => (
                                            <tr
                                                key={device.device_id || device.serial_number}
                                                className={
                                                    openingDevice === get_cle_appareil(device)
                                                        ? "is-opening"
                                                        : ""
                                                }
                                                onClick={() => ouvrir_appareil(device)}
                                            >
                                                <td>{device.modele || "—"}</td>
                                                <td className="pr-mono">{device.serial_number || "—"}</td>
                                                <td className="pr-mono">{device.ip_adress || "—"}</td>
                                                <td>{formatDate(device.derniere_detection) || "—"}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="pr-empty">Aucun appareil associé.</p>
                        )}
                        {deviceError ? <p className="pr-link-error">{deviceError}</p> : null}
                    </section>

                    <section className="dv-panel" id="pr-users">
                        <div className="dv-panel-head">
                            <span className="dv-panel-title">
                                <Users size={12} /> Utilisateurs associés
                            </span>
                            <span className="dv-panel-meta">{users.length}</span>
                        </div>
                        {users.length ? (
                            <div className="pr-table-wrap">
                                <table className="pr-table is-static">
                                    <thead>
                                        <tr>
                                            <th>Email</th>
                                            <th>Dernière utilisation</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((user, index) => (
                                            <tr key={user.id || user.email || index}>
                                                <td>{user.email || "—"}</td>
                                                <td>{formatDate(user.derniere_utilisation) || "—"}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="pr-empty">Aucun utilisateur associé.</p>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}

export default DetailImprimante;
