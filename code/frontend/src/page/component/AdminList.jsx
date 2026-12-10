import { useState } from "react";
import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import AnimatedNumber from "../../components/AnimatedNumber";
import SelectClair from "../component/SelectClair";

function AdminList({
    bandCells = [],
    centerBand = false,
    filters,
    actions,
    countLabel,
    items = [],
    columns = [],
    selectable = false,
    selected = [],
    onToggleSelect,
    loading = false,
    error = "",
    emptyTitle = "Aucune donnée",
    emptySubtitle,
    emptyIcon: EmptyIcon = Inbox,
    page = 1,
    totalPages = 1,
    pageSize = 10,
    showAll = false,
    onPageChange,
    onPageSizeChange,
}) {
    const [railOuvert, setRailOuvert] = useState(true);
    const bandCount = Math.max(bandCells.length, 1);
    const bandCentree = centerBand && bandCells.length === 1;

    return (
        <div className="ev ad-list">
            <section className="ev-band">
                <div
                    className="ev-band-grid"
                    style={{ gridTemplateColumns: bandCentree ? "1fr" : `repeat(${bandCount}, minmax(0, 1fr))` }}
                >
                    {bandCells.map((cell) => (
                        <div className={`ev-band-cell${bandCentree ? " ev-band-cell--center" : ""}`} key={cell.label}>
                            <span className="ev-band-label">{cell.label}</span>
                            <span className="ev-band-value">
                                {typeof cell.value === "number"
                                    ? <AnimatedNumber value={cell.value} />
                                    : cell.value}
                            </span>
                        </div>
                    ))}
                </div>
            </section>

            <div className="ev-surface">
                {filters ? (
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
                        {railOuvert ? <div className="ev-rail-body">{filters}</div> : null}
                    </aside>
                ) : null}

                <div className="ev-main">
                    <div className="ev-toolbar ad-toolbar">
                        <span className="ev-label">{countLabel}</span>
                        <div className="ad-toolbar-right">
                            {actions ? <div className="ad-toolbar-actions">{actions}</div> : null}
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
                                        onChange={(value) => {
                                            if (value === "all") onPageSizeChange?.("all");
                                            else onPageSizeChange?.(Number(value));
                                        }}
                                    />
                                </div>
                            </label>
                        </div>
                    </div>

                    {error ? <p className="ev-error">{error}</p> : null}

                    {loading && items.length === 0 ? (
                        <p className="ad-loading">Chargement…</p>
                    ) : items.length === 0 ? (
                        <EmptyState
                            icon={EmptyIcon}
                            title={emptyTitle}
                            subtitle={emptySubtitle}
                        />
                    ) : (
                        <div className="ad-table-wrap">
                            <table className="ad-table">
                                <thead>
                                    <tr>
                                        {selectable ? <th className="ad-check-cell" aria-label="Sélection" /> : null}
                                        {columns.map((column) => (
                                            <th key={column.header} className={column.className || ""}>
                                                {column.header}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((item, index) => (
                                        <tr key={item.id ?? index}>
                                            {selectable ? (
                                                <td className="ad-check-cell">
                                                    <input
                                                        type="checkbox"
                                                        className="ad-checkbox"
                                                        checked={selected.includes(item.id)}
                                                        onChange={() => onToggleSelect?.(item.id)}
                                                        aria-label="Sélectionner"
                                                    />
                                                </td>
                                            ) : null}
                                            {columns.map((column) => (
                                                <td key={column.header} className={column.className || ""}>
                                                    {column.render
                                                        ? column.render(item)
                                                        : item[column.accessor]}
                                                </td>
                                            ))}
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
                            onClick={() => onPageChange?.(Math.max(1, page - 1))}
                        >
                            Précédent
                        </button>
                        <span>{page} / {totalPages || 1}</span>
                        <button
                            type="button"
                            className="ev-pill"
                            disabled={page >= totalPages || showAll}
                            onClick={() => onPageChange?.(page + 1)}
                        >
                            Suivant
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminList;
