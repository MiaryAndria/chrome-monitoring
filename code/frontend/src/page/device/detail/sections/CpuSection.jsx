import { useEffect, useState } from "react";
import { Activity, Cpu, Gauge as GaugeIcon, Thermometer, TrendingUp, } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis, Tooltip } from "recharts";
import SectionShell from "./SectionShell";
import { Gauge, Panel, PeriodList, SectionEmpty, } from "./SectionUi";
import { chartAxisProps, chartTooltipProps } from "./chartTheme";
import { extractCpuSummary, getCpuLatest, getCpuSomme, } from "../../../../fonction/deviceFonction";
import { cleanLabel, formatDate, tempTone } from "../../../../fonction/utils/util";

function CpuContent({ data, deviceId }) {
    const [latest, setLatest] = useState(null);
    const [somme, setSomme] = useState(null);
    const [sommeLoading, setSommeLoading] = useState(false);

    const chargerLatest = async () => {
        try {
            const value = await getCpuLatest(deviceId);
            setLatest(value);
        } catch (e) {
            console.log(e);
        }
    };

    const chargerSomme = async () => {
        setSommeLoading(true);
        try {
            const value = await getCpuSomme(deviceId, {
                date_debut: data.appliedFrom,
                date_fin: data.appliedTo,
            });
            setSomme(value);
        } catch (e) {
            console.error(e);
        } finally {
            setSommeLoading(false);
        }
    };

    useEffect(() => {
        if (!deviceId) return;
        chargerLatest();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [deviceId]);

    useEffect(() => {
        if (!deviceId || !data.appliedFrom || !data.appliedTo) return;
        chargerSomme();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [deviceId, data.appliedFrom, data.appliedTo]);

    const summary = extractCpuSummary(data.reports);
    if (!summary && !latest) {
        return (
            <SectionEmpty
                icon={Cpu}
                title="Aucune donnée CPU disponible"
                description="Aucun rapport processeur n’a été reçu pour cet appareil."
            />
        );
    }

    const latestUtil = latest?.cpu_utiliser ?? summary?.latestUtil ?? null;
    const latestTime = latest?.date ?? summary?.latestUtilTime ?? null;
    const chartData = [...(summary?.utilHistory || [])].reverse();
    const hasFilter = Boolean(data.appliedFrom || data.appliedTo);
    const maxUtil = Math.max(10, ...chartData.map((item) => Number(item.value) || 0));
    const yMax = Math.ceil(maxUtil / 10) * 10;

    return (
        <div className="dv-panels">
            <Panel
                title="Utilisation actuelle"
                icon={GaugeIcon}
                meta={formatDate(latestTime)}
                className="span-5"
            >
                <div className="dv-gauge-wrap">
                    <Gauge value={latestUtil} label="du processeur" />
                    <div className="dv-gauge-side">
                        <div>
                            <span>Temp. max</span>
                            <strong>{summary?.maxTemperature !== null && summary?.maxTemperature !== undefined ? `${summary.maxTemperature}°C` : "—"}</strong>
                        </div>
                        <div>
                            <span>Capteurs</span>
                            <strong>{summary?.latestTemps?.length || 0}</strong>
                        </div>
                        <div>
                            <span>Relevés</span>
                            <strong>{data.reports.length}</strong>
                        </div>
                    </div>
                </div>
            </Panel>

            <Panel
                title="Utilisation sur la période"
                icon={TrendingUp}
                meta={hasFilter ? "Période filtrée" : "Toutes les données"}
                className="span-7"
            >
                {!hasFilter ? (
                    <p className="dv-hint">
                        Sélectionnez une période dans le rail de dates pour calculer
                        l’utilisation sur la période.
                    </p>
                ) : sommeLoading ? (
                    <p className="dv-hint">Calcul de la période…</p>
                ) : !somme ? (
                    <p className="dv-hint">Aucune donnée sur cette période.</p>
                ) : (
                    <PeriodList
                        items={somme.detail || []}
                        total={somme.total}
                        totalLabel="Total"
                        sameDay={Boolean(somme.same_day)}
                        formatValue={(value) => `${Number(value).toFixed(2)} %`}
                        emptyText="Aucune donnée relevée sur cette période."
                    />
                )}
            </Panel>

            {summary?.latestTemps?.length ? (
                <Panel
                    title="Températures par capteur"
                    icon={Thermometer}
                    meta={formatDate(summary.latestTempTime)}
                    className="span-12"
                >
                    <div className="dv-sensor-grid">
                        {summary.latestTemps.map((sensor, index) => {
                            const tone = tempTone(sensor.temperatureCelsius);
                            return (
                                <div className={`dv-sensor ${tone}`.trim()} key={`${sensor.label}-${index}`}>
                                    <span className="dv-sensor-name">{cleanLabel(sensor.label)}</span>
                                    <strong className="dv-sensor-value">
                                        {sensor.temperatureCelsius}°C
                                    </strong>
                                    <div className="dv-sensor-track">
                                        <div
                                            className="dv-sensor-bar"
                                            style={{ width: `${Math.min(Number(sensor.temperatureCelsius) || 0, 100)}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </Panel>
            ) : null}

            {chartData.length ? (
                <Panel
                    title="Historique d’utilisation"
                    icon={Activity}
                    meta={`${chartData.length} relevé(s)`}
                    className="span-12"
                >
                    <div className="dv-chart-scroll">
                        <div
                            className="dv-chart"
                            style={{ minWidth: Math.max(chartData.length * 30, 340) }}
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#2789A0" vertical={false} />
                                    <XAxis
                                        dataKey="time"
                                        tickFormatter={(value) => {
                                            try {
                                                return new Date(value).toLocaleTimeString("fr-FR", {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                });
                                            } catch {
                                                return "";
                                            }
                                        }}
                                        {...chartAxisProps}
                                    />
                                    <YAxis
                                        domain={[0, yMax]}
                                        ticks={[0, yMax / 4, yMax / 2, (yMax * 3) / 4, yMax]}
                                        tickFormatter={(value) => `${value}%`}
                                        {...chartAxisProps}
                                    />
                                    <RechartsTooltip
                                        {...chartTooltipProps}
                                        labelFormatter={(value) => formatDate(value)}
                                        formatter={(value) => [`${value}%`, "Utilisation"]}
                                    />
                                    <Bar dataKey="value" fill="#2789A0" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                                    <Tooltip
                                        cursor={{ fill: "rgba(39,137,160,0.08)" }}
                                        contentStyle={{
                                            background: "#E4F4F7",
                                            border: "1px solid #2789A0",
                                            borderRadius: 10,
                                            boxShadow: "0 10px 24px rgba(9,64,90,0.14)",
                                            fontSize: 12,
                                            padding: "8px 12px",
                                        }}
                                        labelStyle={{ color: "#3F6B7B", fontSize: 11, marginBottom: 2 }}
                                        itemStyle={{ color: "#09405A", fontFamily: "var(--sfi-mono)", fontSize: 12 }}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </Panel>
            ) : null}
        </div>
    );
}

function CpuSection() {
    return (
        <SectionShell section="cpu">
            {(context) => <CpuContent {...context} />}
        </SectionShell>
    );
}

export default CpuSection;
