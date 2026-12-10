import { memo } from 'react';

function Pagination({ page, pageSize, totalPages, total, loading, onPageChange, onPageSizeChange, showAll = false }) {
    const pages = totalPages || 1;
    const totalLabel = total > 1 ? `${total} résultats` : `${total} résultat`;

    const handleSizeChange = (e) => {
        const val = e.target.value;
        if (val === 'all') {
            onPageSizeChange('all');
        } else {
            onPageSizeChange(Number(val));
        }
    };

    return (
        <div className="flex flex-wrap justify-center items-center gap-4 mt-8 pb-4">
            <label className="flex items-center gap-2 text-xs text-[var(--sfi-slate)]">
                Par page
                <select
                    value={showAll ? 'all' : pageSize}
                    onChange={handleSizeChange}
                    className="bg-[var(--sfi-surface-2)] border border-[var(--sfi-line)] rounded-lg px-2 py-1 text-xs text-[var(--sfi-slate)] outline-none focus:border-[var(--sfi-teal-500)]"
                >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value="all">Voir tout</option>
                </select>
            </label>

            {!showAll && (
                <>
                    <button
                        className="pagination-btn"
                        disabled={loading || page <= 1}
                        onClick={() => onPageChange(page - 1)}
                    >
                        Précédent
                    </button>

                    <div className="pagination-indicator">
                        {page} <span className="pagination-separator">/</span> {pages}
                    </div>

                    <button
                        className="pagination-btn"
                        disabled={loading || page >= pages}
                        onClick={() => onPageChange(page + 1)}
                    >
                        Suivant
                    </button>
                </>
            )}

            <span className="text-xs text-[var(--sfi-placeholder)]">{totalLabel}</span>
        </div>
    );
}

export default memo(Pagination);
