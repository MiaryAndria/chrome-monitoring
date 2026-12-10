import { useEffect, useState } from "react";
import { HardDrive } from "lucide-react";
import SectionShell from "./SectionShell";
import { Panel, SectionEmpty } from "./SectionUi";
import { extractStorageSummary, getDiskLatest, } from "../../../../fonction/deviceFonction";
import { formatBytes, formatDate, usagePercent, } from "../../../../fonction/utils/util";

function StorageContent({ data, device, deviceId }) {
    const [latest, setLatest] = useState(null);

    const chargerLatest = async () => {
        try {
            const value = await getDiskLatest(deviceId);
            setLatest(value);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        if (!deviceId) return;
        chargerLatest();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [deviceId]);

    const summary = extractStorageSummary(data.reports);
    const disk = summary?.disks?.[0] ?? null;
    const total = latest?.total_reel ?? device?.disk_total ?? disk?.storageTotalBytes ?? null;
    const free = latest?.disponible?? disk?.storageFreeBytes?? device?.disk_free?? null;
    const used = latest?.total_utiliser?? disk?.storageUsedBytes?? (total !== null && free !== null ? Math.max(total - free, 0) : device?.disk_used ?? null);
    const pct = total !== null && free !== null? usagePercent(free, total): (device?.disk_total && device?.disk_free ? usagePercent(device.disk_free, device.disk_total) : null);
    const observedAt = latest?.date ?? summary?.time ?? null;
    const usedPct = pct !== null ? Math.min(Math.max(pct, 0), 100) : 0;
    const freePct = 100 - usedPct;

    if (total === null && used === null && free === null) {
        return (
            <SectionEmpty
                icon={HardDrive}
                title="Aucune donnée de stockage disponible"
                description="Aucun rapport disque n’a été reçu pour cet appareil."
            />
        );
    }

    return (
        <div className="dv-panels">
            <div className="dv-storage-grid">
                <Panel title="Total" meta="Capacité du disque">
                    <div className="dv-big-number">{formatBytes(total)}</div>
                    <span className="dv-big-caption">Capacité totale</span>
                </Panel>
                <Panel title="Utilisé" meta="Espace occupé">
                    <div className="dv-big-number is-warn">{formatBytes(used)}</div>
                    <span className="dv-big-caption">Espace utilisé</span>
                </Panel>
                <Panel title="Libre" meta="Espace disponible">
                    <div className="dv-big-number is-ok">{formatBytes(free)}</div>
                    <span className="dv-big-caption">Espace libre</span>
                </Panel>
            </div>

            <Panel
                title="Capacité du disque"
                icon={HardDrive}
                meta={formatDate(observedAt)}
                className="span-12"
            >
                <div className="dv-capacity-head">
                    <div>
                        <span className="dv-capacity-label">Modèle</span>
                        <strong>{device?.disk_model || disk?.volumeId || "Disque principal"}</strong>
                    </div>
                    <div className="dv-capacity-pct">
                        <strong>{pct !== null ? pct : "—"}</strong>
                        <span>% utilisé</span>
                    </div>
                </div>
                <div className="dv-capacity-track">
                    <div
                        className="dv-capacity-bar is-warn"
                        style={{ width: `${usedPct}%` }}
                    />
                    <div
                        className="dv-capacity-bar is-free"
                        style={{ width: `${freePct}%` }}
                    />
                </div>
                <div className="dv-capacity-legend">
                    <span><i className="is-used" /> Utilisé</span>
                    <span><i className="is-free" /> Libre</span>
                </div>
            </Panel>
        </div>
    );
}

function StorageSection() {
    return (
        <SectionShell section="stockage">
            {(context) => <StorageContent {...context} />}
        </SectionShell>
    );
}

export default StorageSection;
