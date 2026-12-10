import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {ArrowLeft,Check,ChevronRight,Copy,Download,Laptop,} from "lucide-react";
import {extractBatterySummary,extractCpuSummary,extractPeripheralsSummary,extractRamSummary,extractStorageSummary,} from "../../../fonction/deviceFonction";
import {copyToClipboard,exportExcel,exportPdf,formatBytes,usagePercent,statutClasse,statutClasseParId,parseUtilisateurs} from "../../../fonction/utils/util";



function DeviceHub() {
    const navigate = useNavigate();
    const { device, generalData, loading, error, deviceId } = useOutletContext();
    const [copiedSN, setCopiedSN] = useState(null);
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);

    const handleCopySN = async (serialNumber) => {
        if (!serialNumber) return;
        const ok = await copyToClipboard(serialNumber);
        if (!ok) return;
        setCopiedSN(serialNumber);
        setTimeout(() => setCopiedSN(null), 2000);
    };

    const handleExport = async (format) => {
        try {
            setExporting(true);
            const exportFn = format === "pdf" ? exportPdf : exportExcel;
            await exportFn({ onglet: "general", id: deviceId });
            setExportOpen(false);
        } catch (e) {
            console.error(e);
        } finally {
            setExporting(false);
        }
    };

    if (loading) {
        return (
            <div className="device-detail dv-hub-page">
                <div className="dv-hub-loading">Chargement de l’appareil…</div>
            </div>
        );
    }

    if (error || !device) {
        return (
            <div className="device-detail dv-hub-page">
                <div className="dv-hub-empty">
                    <Laptop size={30} />
                    <p>Appareil introuvable ou aucune donnée disponible.</p>
                    <button
                        type="button"
                        className="dv-placeholder-btn"
                        onClick={() => navigate("/liste/device")}
                    >
                        Retour à la liste
                    </button>
                </div>
            </div>
        );
    }

    const cpu = extractCpuSummary(generalData?.cpu);
    const ram = extractRamSummary(generalData?.ram, device.ram_total);
    const storage = extractStorageSummary(generalData?.stockage);
    const battery = extractBatterySummary(generalData?.batterie);
    const peripherals = extractPeripheralsSummary(generalData?.peripheriques);

    const cpuUtil = cpu?.latestUtil ?? null;
    const cpuTemp = cpu?.maxTemperature
        ?? (cpu?.latestTemps?.length
            ? Math.max(...cpu.latestTemps.map((t) => Number(t.temperatureCelsius) || 0))
            : null);

    const ramTotal = device.ram_total ?? ram?.total ?? null;
    const ramFree = ram?.free ?? null;

    const disk = storage?.disks?.[0] ?? null;
    const storageTotal = device.disk_total ?? disk?.storageTotalBytes ?? null;
    const storageFree = device.disk_free ?? disk?.storageFreeBytes ?? null;
    const storagePct = storageTotal !== null && storageFree !== null
        ? usagePercent(storageFree, storageTotal)
        : null;

    const batteryLabel = battery?.health
        ? battery.health.replace("BATTERY_HEALTH_", "").replace(/_/g, " ")
        : null;
    const batteryCycles = battery?.cycleCount ?? null;

    const peripheralCount = peripherals?.length ?? 0;

    const cells = [
        {
            key: "cpu",
            label: "Processeur",
            value: cpuUtil !== null ? cpuUtil : "—",
            unit: cpuUtil !== null ? "%" : "",
            sub: cpuTemp !== null ? `Temp max ${cpuTemp}°C` : "Utilisation actuelle",
            empty: cpuUtil === null,
        },
        {
            key: "ram",
            label: "Mémoire RAM",
            value: ramFree !== null ? formatBytes(ramFree) : "—",
            unit: ramFree !== null ? "libre" : "",
            sub: ramTotal !== null ? `sur ${formatBytes(ramTotal)}` : "Mémoire libre",
            empty: ramFree === null,
        },
        {
            key: "stockage",
            label: "Stockage",
            value: storagePct !== null ? storagePct : "—",
            unit: storagePct !== null ? "%" : "",
            sub: storageTotal !== null ? `${formatBytes(storageTotal)} capacité` : "Capacité disque",
            empty: storagePct === null,
        },
        {
            key: "reseau",
            label: "Réseau",
            value: device.ip_adress || "—",
            unit: "",
            sub: device.mac_adress || "Adresse IP",
            empty: !device.ip_adress,
        },
        {
            key: "peripheriques",
            label: "Périphériques",
            value: peripheralCount,
            unit: peripheralCount > 1 ? "connectés" : "connecté",
            sub: `${generalData?.peripheriques?.length || 0} relevés`,
            empty: false,
        },
        {
            key: "batterie",
            label: "Batterie",
            value: batteryLabel || "Aucune donnée",
            unit: "",
            sub: batteryCycles !== null ? `${batteryCycles} cycle(s)` : "État de la batterie",
            empty: !batteryLabel,
        },
    ];

    const status = String(device.status || "INCONNU").toUpperCase();
    const utilisateurs = parseUtilisateurs(device.utilisateurs_recents);

    return (
        <div className="device-detail dv-hub-page">
            <div className="dv-bento">
                <div className="dv-bento-head">
                    <button
                        type="button"
                        className="dv-back"
                        onClick={() => navigate(-1)}
                        aria-label="Retour"
                    >
                        <ArrowLeft size={16} />
                    </button>
                    <div className="dv-bento-head-text">
                        <h1 className="dv-bento-title">{device.modele || "Modèle inconnu"}</h1>
                        <p className="dv-bento-sub">
                            S/N <span className="dv-mono">{device.serial_number || "—"}</span>
                        </p>
                    </div>
                    <span className={`dv-hub-status ${statutClasse(device.status)}`}>
                        {status}
                    </span>
                </div>

                <div className="dv-bento-body">
                    <aside className="dv-bento-left">
                        <section className="dv-block">
                            <h2 className="dv-block-title">Appareils</h2>
                            <dl className="dv-rows">
                                <div className="dv-row">
                                    <dt>Modèle</dt>
                                    <dd title={device.modele || "Modèle inconnu"}>
                                        {device.modele || "Modèle inconnu"}
                                    </dd>
                                </div>
                                <div className="dv-row">
                                    <dt>N° de série</dt>
                                    <dd className="dv-row-serial">
                                        <span
                                            className="dv-mono"
                                            title={device.serial_number || "—"}
                                        >
                                            {device.serial_number || "—"}
                                        </span>
                                        <button
                                            type="button"
                                            className="dv-inline-btn"
                                            onClick={() => handleCopySN(device.serial_number)}
                                            aria-label="Copier le numéro de série"
                                            title="Copier le numéro de série"
                                        >
                                            {copiedSN === device.serial_number ? (
                                                <Check size={12} />
                                            ) : (
                                                <Copy size={12} />
                                            )}
                                        </button>
                                    </dd>
                                </div>
                                <div className="dv-row">
                                    <dt>Filiale</dt>
                                    <dd title={device.filiale || "Non attribuée"}>
                                        {device.filiale || "Non attribuée"}
                                    </dd>
                                </div>
                                <div className="dv-row">
                                    <dt>Version OS</dt>
                                    <dd className="dv-mono">{device.chromeos_version || "—"}</dd>
                                </div>
                                {/* <div className="dv-row">
                                    <dt>Utilisateur récent</dt>
                                    <dd title={device.utilisateurs_recents || "Non renseigné"}>
                                        {device.utilisateurs_recents || "Non renseigné"}
                                    </dd>
                                </div> */}
                                <div className="dv-row dv-row-stack">
                                    <dt>
                                        Utilisateurs récents
                                        {utilisateurs.length > 0 && (
                                            <span className="dv-count">{utilisateurs.length}</span>
                                        )}
                                    </dt>
                                    <dd>
                                        {utilisateurs.length === 0 ? (
                                            "Non renseigné"
                                        ) : (
                                            <ul className="dv-user-list">
                                                {utilisateurs.map((u) => (
                                                    <li key={u} title={u}>{u}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </dd>
                                </div>
                            </dl>
                        </section>

                        <section className="dv-block">
                            <h2 className="dv-block-title">Composants</h2>
                            <dl className="dv-rows">
                                <div className="dv-row">
                                    <dt>Processeur</dt>
                                    <dd title={device.cpu_model || "—"}>
                                        {device.cpu_model || "—"}
                                    </dd>
                                </div>
                                <div className="dv-row">
                                    <dt>Architecture</dt>
                                    <dd>{device.cpu_architecture || "—"}</dd>
                                </div>
                                <div className="dv-row">
                                    <dt>Fréquence max</dt>
                                    <dd className="dv-mono">{device.cpu_freq_max_label || "—"}</dd>
                                </div>
                            </dl>
                        </section>

                        <section className="dv-block">
                            <h2 className="dv-block-title">Stockage</h2>
                            <dl className="dv-rows">
                                <div className="dv-row">
                                    <dt>Modèle du disque</dt>
                                    <dd title={device.disk_model || "—"}>
                                        {device.disk_model || "—"}
                                    </dd>
                                </div>
                                <div className="dv-row">
                                    <dt>Capacité</dt>
                                    <dd className="dv-mono">
                                        {device.disk_total_label || formatBytes(device.disk_total)}
                                    </dd>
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
                            {exportOpen && (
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
                            )}
                        </div>
                    </aside>

                    <div className="dv-bento-right">
                        {cells.map((cell) => (
                            <button
                                key={cell.key}
                                type="button"
                                className="dv-cell"
                                onClick={() => navigate(`/device/${deviceId}/${cell.key}`)}
                            >
                                <span className="dv-cell-label">{cell.label}</span>
                                <span className="dv-cell-main">
                                    <span
                                        className={
                                            cell.empty
                                                ? "dv-cell-value is-empty"
                                                : "dv-cell-value"
                                        }
                                    >
                                        {cell.value}
                                    </span>
                                    {cell.unit ? (
                                        <span className="dv-cell-unit">{cell.unit}</span>
                                    ) : null}
                                </span>
                                <span className="dv-cell-sub">{cell.sub}</span>
                                <ChevronRight size={14} className="dv-cell-chevron" />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DeviceHub;
