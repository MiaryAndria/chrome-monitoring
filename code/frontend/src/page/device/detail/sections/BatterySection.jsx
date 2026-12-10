import { AlertTriangle, Battery, ShieldCheck } from "lucide-react";
import SectionShell from "./SectionShell";
import { Panel, SectionEmpty, Stat } from "./SectionUi";
import { extractBatterySummary } from "../../../../fonction/deviceFonction";
import { formatDate } from "../../../../fonction/utils/util";

function BatteryContent({ data }) {
    const summary = extractBatterySummary(data.reports);

    if (!summary) {
        return (
            <SectionEmpty
                icon={Battery}
                title="Aucune donnée disponible"
                description="Aucun rapport batterie n’a été reçu pour cet appareil."
            />
        );
    }

    const healthLabel = summary.health
        ? summary.health.replace("BATTERY_HEALTH_", "").replace(/_/g, " ")
        : null;
    const healthIsGood = summary.health?.includes("NORMAL") || summary.health?.includes("GOOD");
    const wearPct = summary.fullChargeCapacity && summary.designCapacity
        ? Math.round((parseInt(summary.fullChargeCapacity, 10) / parseInt(summary.designCapacity, 10)) * 100)
        : null;

    return (
        <div className="dv-panels">
            <Panel
                title="État de la batterie"
                icon={Battery}
                meta={formatDate(summary.time)}
                className="span-12"
            >
                <div className="dv-battery-head">
                    {healthLabel ? (
                        <span className={`dv-health-badge ${healthIsGood ? "is-ok" : "is-warn"}`}>
                            {healthIsGood ? <ShieldCheck size={13} /> : <AlertTriangle size={13} />}
                            {healthLabel}
                        </span>
                    ) : (
                        <span className="dv-health-badge">État inconnu</span>
                    )}
                    {wearPct !== null ? (
                        <span className="dv-battery-capacity">
                            Santé <strong>{wearPct}%</strong>
                        </span>
                    ) : null}
                </div>

                <div className="dv-stat-grid dv-battery-stats">
                    <Stat
                        label="Cycles de charge"
                        value={summary.cycleCount ?? "—"}
                        sub="Cycles enregistrés"
                    />
                    <Stat
                        label="Capacité actuelle"
                        value={summary.fullChargeCapacity
                            ? (parseInt(summary.fullChargeCapacity, 10) / 1000).toFixed(1)
                            : "—"}
                        unit={summary.fullChargeCapacity ? "Wh" : ""}
                        sub="Full charge capacity"
                    />
                    <Stat
                        label="Capacité d’origine"
                        value={summary.designCapacity
                            ? (parseInt(summary.designCapacity, 10) / 1000).toFixed(1)
                            : "—"}
                        unit={summary.designCapacity ? "Wh" : ""}
                        sub="Design capacity"
                    />
                    <Stat
                        label="Tension"
                        value={summary.voltage
                            ? (parseInt(summary.voltage, 10) / 1000).toFixed(2)
                            : "—"}
                        unit={summary.voltage ? "V" : ""}
                        sub="Tension mesurée"
                    />
                </div>

                {wearPct !== null ? (
                    <div className="dv-health">
                        <div className="dv-health-head">
                            <span>Santé de la batterie</span>
                            <strong>{wearPct}%</strong>
                        </div>
                        <div className="dv-health-track">
                            <div
                                className={
                                    wearPct > 80
                                        ? "dv-health-bar is-ok"
                                        : wearPct > 50
                                            ? "dv-health-bar is-warn"
                                            : "dv-health-bar is-hot"
                                }
                                style={{ width: `${Math.min(wearPct, 100)}%` }}
                            />
                        </div>
                    </div>
                ) : null}

                <div className="dv-battery-details">
                    <div>
                        <span>Fabricant</span>
                        <strong>{summary.manufacturer || "—"}</strong>
                    </div>
                    <div>
                        <span>N° de série batterie</span>
                        <strong className="dv-mono">{summary.serialNumber || "—"}</strong>
                    </div>
                    <div>
                        <span>Statut</span>
                        <strong>{summary.status || "—"}</strong>
                    </div>
                </div>
            </Panel>
        </div>
    );
}

function BatterySection() {
    return (
        <SectionShell section="batterie">
            {(context) => <BatteryContent {...context} />}
        </SectionShell>
    );
}

export default BatterySection;
