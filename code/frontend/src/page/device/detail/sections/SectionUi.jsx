import { Inbox } from "lucide-react";
import { formatDateTime } from "../../../../fonction/utils/util";

export function Panel({ title, icon: Icon, meta, children, className = "" }) {
    return (
        <section className={`dv-panel ${className}`.trim()}>
            <div className="dv-panel-head">
                <span className="dv-panel-title">
                    {Icon ? <Icon size={12} /> : null}
                    {title}
                </span>
                {meta ? <span className="dv-panel-meta">{meta}</span> : null}
            </div>
            {children}
        </section>
    );
}

export function SectionEmpty({
    icon: Icon = Inbox,
    title = "Aucune donnée disponible",
    description,
}) {
    return (
        <div className="dv-empty-panel">
            <Icon size={26} />
            <p>{title}</p>
            {description ? <span>{description}</span> : null}
        </div>
    );
}

export function Gauge({ value, label = "utilisé", tone = "" }) {
    const numeric = Number(value);
    const pct = Number.isFinite(numeric) ? Math.max(0, Math.min(100, numeric)) : 0;
    const toneClass = tone || (pct >= 85 ? "is-hot" : pct >= 60 ? "is-warn" : "is-ok");

    return (
        <div className={`dv-gauge ${toneClass}`} style={{ "--dv-pct": `${pct}%` }}>
            <span className="dv-gauge-tip">{pct} % {label}</span>
            <div className="dv-gauge-inner">
                <strong className="dv-gauge-value">
                    {value === null || value === undefined ? "—" : value}
                    {value !== null && value !== undefined ? "%" : ""}
                </strong>
                <span className="dv-gauge-label">{label}</span>
            </div>
        </div>
    );
}

export function Stat({ label, value, unit, sub, tone = "" }) {
    return (
        <div className={`dv-stat ${tone}`.trim()}>
            <span className="dv-stat-label">{label}</span>
            <span className="dv-stat-value">
                {value}
                {unit ? <small>{unit}</small> : null}
            </span>
            {sub ? <span className="dv-stat-sub">{sub}</span> : null}
        </div>
    );
}

export function PeriodList({
    items = [],
    total,
    totalLabel = "Total",
    sameDay = false,
    formatValue,
    emptyText = "Aucune donnée relevée sur cette période.",
}) {
    if (!items.length) {
        return <p className="dv-hint">{emptyText}</p>;
    }

    const hasValue = items.some((item) => item.valeur !== null && item.valeur !== undefined);
    if (!hasValue) {
        return <p className="dv-hint">{emptyText}</p>;
    }

    return (
        <div className="dv-period">
            {!sameDay && total !== null && total !== undefined ? (
                <div className="dv-period-total">
                    <span>{totalLabel}</span>
                    <strong>{formatValue(total)}</strong>
                </div>
            ) : null}
            <div className="dv-period-list">
                {items.map((item, index) => (
                    <div className="dv-period-row" key={`${item.datetime || item.date}-${index}`}>
                        <span>
                            {sameDay
                                ? formatDateTime(item.datetime)
                                : (item.date ? item.date.split("-").reverse().join("/") : "—")}
                        </span>
                        {item.valeur === null || item.valeur === undefined ? (
                            <span className="dv-period-empty">Aucune donnée</span>
                        ) : (
                            <strong>{formatValue(item.valeur)}</strong>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
