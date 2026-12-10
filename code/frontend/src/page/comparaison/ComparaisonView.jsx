import { formatBytes, formatFreq, formatPct } from "../../fonction/utils/util";
import ComparaisonExport from "./ComparaisonExport";

const splitLabel = (label) => {
    const value = String(label || "");
    const [serial, ...reste] = value.split(" · ");
    return {
        serial: serial || "—",
        version: reste.join(" · "),
    };
};

const largeur = (value) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(100, n));
};

function UsageRow({ label, a, b }) {
    return (
        <div className="cmpv-usage-row">
            <div className="cmpv-side is-a">
                <span className="cmpv-pct">{formatPct(a)}</span>
                <div className="cmpv-track">
                    <span className="cmpv-fill is-a" style={{ width: `${largeur(a)}%` }} />
                </div>
            </div>
            <div className="cmpv-usage-label">{label}</div>
            <div className="cmpv-side is-b">
                <div className="cmpv-track">
                    <span className="cmpv-fill is-b" style={{ width: `${largeur(b)}%` }} />
                </div>
                <span className="cmpv-pct">{formatPct(b)}</span>
            </div>
        </div>
    );
}

function VersionColumn({ side, resultat }) {
    const cpuUsage = resultat.cpu?.usage?.[side];
    const cpuPuissance = resultat.cpu?.puissance?.[side];
    const ramUsage = resultat.ram?.usage?.[side];
    const ramPuissance = resultat.ram?.puissance?.[side];

    return (
        <div className={side === "a" ? "cmpv-col is-a" : "cmpv-col is-b"}>
            <div className="cmpv-card">
                <h4>CPU</h4>
                <div className="cmpv-row">
                    <span>Usage</span>
                    <strong>{formatPct(cpuUsage?.moyenne)}</strong>
                </div>
                <div className="cmpv-row">
                    <span>Puissance</span>
                </div>
                <div className="cmpv-model">{cpuPuissance?.cpu_model || "—"}</div>
                <div className="cmpv-sub">
                    {formatFreq(cpuPuissance?.freq_max_proc)} · {cpuPuissance?.cpu_architecture || "—"}
                </div>
            </div>

            <div className="cmpv-card">
                <h4>RAM</h4>
                <div className="cmpv-row">
                    <span>Capacité</span>
                    <strong>{formatBytes(ramPuissance?.ram_total)}</strong>
                </div>
                <div className="cmpv-row">
                    <span>Usage</span>
                    <strong>{formatPct(ramUsage?.moyenne_pct)}</strong>
                </div>
                <div className="cmpv-sub">
                    {formatBytes(ramUsage?.moyenne_util)} / {formatBytes(ramUsage?.total)}
                </div>
            </div>
        </div>
    );
}

function ComparaisonView({ resultat, labels, comparaisonId }) {
    if (!resultat) return null;

    const a = splitLabel(labels?.a);
    const b = splitLabel(labels?.b);
    const cpuA = resultat.cpu?.usage?.a?.moyenne;
    const cpuB = resultat.cpu?.usage?.b?.moyenne;
    const ramA = resultat.ram?.usage?.a?.moyenne_pct;
    const ramB = resultat.ram?.usage?.b?.moyenne_pct;

    return (
        <section className="cmpv-view">
            <div className="cmpv-versions">
                <div className="cmpv-version is-a">
                    <strong>{a.serial}</strong>
                    <span>version A</span>
                </div>
                <div className="cmpv-version is-b">
                    <strong>{b.serial}</strong>
                    <span>version B</span>
                </div>
            </div>

            <div className="cmpv-usage">
                <UsageRow label="CPU" a={cpuA} b={cpuB} />
                <UsageRow label="RAM" a={ramA} b={ramB} />
            </div>

            <div className="cmpv-cards">
                <VersionColumn side="a" resultat={resultat} />
                <VersionColumn side="b" resultat={resultat} />
            </div>

            <div className="cmpv-export">
                <ComparaisonExport comparaisonId={comparaisonId} disabled={!resultat} />
            </div>
        </section>
    );
}

export default ComparaisonView;
