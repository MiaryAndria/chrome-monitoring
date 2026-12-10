import { useEffect, useState } from "react";
import { Activity, CalendarDays, MemoryStick, TrendingUp, } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis, Tooltip } from "recharts";
import SectionShell from "./SectionShell";
import { Gauge, Panel, PeriodList, SectionEmpty, Stat, } from "./SectionUi";
import { chartAxisProps, chartTooltipProps } from "./chartTheme";
import { extractRamSummary, getRamLatest, getRamMaxTotal, getRamSomme, } from "../../../../fonction/deviceFonction";
import { formatBytes, formatDate, usagePercent, } from "../../../../fonction/utils/util";

function RamContent({ data, device, deviceId }) {
    const [maxTotal, setMaxTotal] = useState(null);
    const [latest, setLatest] = useState(null);
    const [somme, setSomme] = useState(null);
    const [sommeLoading, setSommeLoading] = useState(false);

    const chargerMaxTotal = async () => {
        try {
            const value = await getRamMaxTotal(deviceId);
            setMaxTotal(value);
        } catch (e) {
            console.error(e);
        }
    };

    const chargerLatest = async () => {
        try {
            const value = await getRamLatest(deviceId);
            setLatest(value);
        } catch (e) {
            console.error(e);
        }
    };

    const chargerSomme = async () => {
        setSommeLoading(true);
        try {
            const value = await getRamSomme(deviceId, {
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
        chargerMaxTotal();
        chargerLatest();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [deviceId]);

    useEffect(() => {
        if (!deviceId || !data.appliedFrom || !data.appliedTo) return;
        chargerSomme();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [deviceId, data.appliedFrom, data.appliedTo]);

    const summary = extractRamSummary(data.reports, maxTotal ?? device?.ram_total);
    if (!summary && !latest) {
        return (
            <SectionEmpty
                icon={MemoryStick}
                title="Aucune donnée mémoire disponible"
                description="Aucun rapport RAM n’a été reçu pour cet appareil."
            />
        );
    }

    const total = maxTotal ?? latest?.ram_total ?? summary?.total ?? device?.ram_total ?? null;
    const free = latest?.ram_libre ?? summary?.free ?? null;
    const used = latest?.ram_utiliser
        ?? (total !== null && free !== null ? Math.max(total - free, 0) : null);
    const pct = latest?.utilisation_pct
        ?? (total !== null && free !== null ? usagePercent(free, total) : null);
    const observedAt = latest?.date ?? summary?.time ?? null;
    const chartData = [...(summary?.freeHistory || [])].reverse();
    const hasFilter = Boolean(data.appliedFrom || data.appliedTo);

    return (
        <div className="dv-panels">
            <Panel
                title="Mémoire utilisée"
                icon={Activity}
                meta={formatDate(observedAt)}
                className="span-4"
            >
                <div className="dv-gauge-wrap">
                    <Gauge value={pct} label="de la mémoire" />
                    <div className="dv-gauge-side">
                        <div>
                            <span>Utilisée</span>
                            <strong>{formatBytes(used)}</strong>
                        </div>
                        <div>
                            <span>Libre</span>
                            <strong>{formatBytes(free)}</strong>
                        </div>
                    </div>
                </div>
            </Panel>

            <Panel
                title="Capacité mémoire"
                icon={MemoryStick}
                meta={total !== null ? `${formatBytes(total)} au total` : "—"}
                className="span-8"
            >
                <div className="dv-stat-grid">
                    <Stat
                        label="Mémoire totale"
                        value={formatBytes(total)}
                        sub="Capacité détectée"
                    />
                    <Stat
                        label="Mémoire utilisée"
                        value={formatBytes(used)}
                        tone="is-warn"
                        sub={pct !== null ? `${pct}% de la capacité` : undefined}
                    />
                    <Stat
                        label="Mémoire libre"
                        value={formatBytes(free)}
                        tone="is-ok"
                        sub="Disponible"
                    />
                    <Stat
                        label="Page faults"
                        value={
                            summary?.pageFaults !== undefined && summary?.pageFaults !== null
                                ? (typeof summary.pageFaults === "number"
                                    ? summary.pageFaults.toLocaleString("fr-FR")
                                    : summary.pageFaults)
                                : "—"
                        }
                        sub="Depuis le dernier relevé"
                    />
                </div>
            </Panel>

            <Panel
                title="Journal par jour"
                icon={CalendarDays}
                meta={hasFilter ? "Période filtrée" : "Toutes les données"}
                className="span-6"
            >
                {!hasFilter ? (
                    <p className="dv-hint">
                        Sélectionnez une période dans le rail de dates pour afficher
                        le journal.
                    </p>
                ) : sommeLoading ? (
                    <p className="dv-hint">Calcul de la période…</p>
                ) : !somme ? (
                    <p className="dv-hint">Aucune donnée sur cette période.</p>
                ) : (
                    <PeriodList
                        items={somme.detail || []}
                        total={somme.total}
                        totalLabel="Total utilisé"
                        sameDay={Boolean(somme.same_day)}
                        formatValue={(value) => formatBytes(value)}
                        emptyText="Aucune donnée relevée sur cette période."
                    />
                )}
            </Panel>

            {chartData.length ? (
                <Panel
                    title="Historique mémoire libre"
                    icon={TrendingUp}
                    meta={`${chartData.length} relevé(s)`}
                    className="span-6"
                >
                    <div className="dv-chart-scroll">
                        <div
                            className="dv-chart"
                            style={{ minWidth: Math.max(chartData.length * 30, 300) }}
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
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
                                        domain={total !== null ? [0, total] : [0, "auto"]}
                                        tickFormatter={(value) => formatBytes(value)}
                                        {...chartAxisProps}
                                    />
                                    <RechartsTooltip
                                        {...chartTooltipProps}
                                        labelFormatter={(value) => formatDate(value)}
                                        formatter={(value) => [formatBytes(value), "Libre"]}
                                    />
                                    <Bar dataKey="free" fill="#09405A" radius={[4, 4, 0, 0]} isAnimationActive={false} />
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

function RamSection() {
    return (
        <SectionShell section="ram">
            {(context) => <RamContent {...context} />}
        </SectionShell>
    );
}

export default RamSection;
