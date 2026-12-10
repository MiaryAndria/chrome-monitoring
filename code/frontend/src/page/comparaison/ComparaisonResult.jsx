import { formatBytes, formatFreq, formatPct } from "../../fonction/utils/util";

function VersionColumn({ side, resultat, labels }) {
    const cpuUsage = resultat.cpu?.usage?.[side];
    const cpuPuissance = resultat.cpu?.puissance?.[side];
    const ramUsage = resultat.ram?.usage?.[side];
    const ramPuissance = resultat.ram?.puissance?.[side];

    return (
        <section className="cmpr-col">
            <header className="cmpr-col-head">
                <span className="cmpr-version">{side === "a" ? "version A" : "version B"}</span>
                <span className="cmpr-label" title={labels?.[side]}>{labels?.[side] || "—"}</span>
            </header>

            <div className="cmpr-col-card">
                <h4>CPU</h4>
                <div className="cmpr-row">
                    <span>Usage</span>
                    <strong>{formatPct(cpuUsage?.moyenne)}</strong>
                </div>
                <div className="cmpr-sub">
                    min {formatPct(cpuUsage?.min)} · max {formatPct(cpuUsage?.max)} · n {cpuUsage?.n ?? "—"}
                </div>
                <div className="cmpr-row">
                    <span>Puissance</span>
                    <strong className="is-model">{cpuPuissance?.cpu_model || "—"}</strong>
                </div>
                <div className="cmpr-sub">
                    {formatFreq(cpuPuissance?.freq_max_proc)} · {cpuPuissance?.cpu_architecture || "—"}
                </div>
            </div>

            <div className="cmpr-col-card">
                <h4>RAM</h4>
                <div className="cmpr-row">
                    <span>Capacité</span>
                    <strong>{formatBytes(ramPuissance?.ram_total)}</strong>
                </div>
                <div className="cmpr-row">
                    <span>Usage</span>
                    <strong>{formatPct(ramUsage?.moyenne_pct)}</strong>
                </div>
                <div className="cmpr-sub">
                    {formatBytes(ramUsage?.moyenne_util)} / {formatBytes(ramUsage?.total)}
                </div>
            </div>
        </section>
    );
}

function ComparaisonResult({ resultat, labels }) {
    if (!resultat) return null;

    return (
        <div className="cmpr-result">
            {resultat.verdict?.resume ? (
                <p className="cmpr-verdict">{resultat.verdict.resume}</p>
            ) : null}

            <div className="cmpr-columns">
                <VersionColumn side="a" resultat={resultat} labels={labels} />
                <VersionColumn side="b" resultat={resultat} labels={labels} />
            </div>
        </div>
    );
}

export default ComparaisonResult;
