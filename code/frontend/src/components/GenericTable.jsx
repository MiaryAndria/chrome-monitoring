import React from 'react';

export default function GenericTable({ columns, data, onRowClick }) {
    const rows = Array.isArray(data) ? data : [];
    return (
        <div className="w-full rounded-2xl bg-[var(--sfi-surface)]">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-[var(--sfi-slate)]">
                    <thead className="text-[10px] uppercase text-[var(--sfi-slate)] tracking-wider font-semibold">
                        <tr>
                            {columns.map((col, idx) => (
                                <th
                                    key={idx}
                                    className={`bg-[var(--sfi-surface-2)] px-5 py-4 ${idx === 0 ? 'rounded-l-[10px]' : ''} ${idx === columns.length - 1 ? 'rounded-r-[10px]' : ''} ${col.className || ''} ${col.sticky ? 'sticky right-0 z-20' : ''}`}
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length} className="px-6 py-10 text-center text-[var(--sfi-placeholder)]">
                                    <span className="block font-medium text-[var(--sfi-slate)]">Aucune donnée à afficher</span>
                                    <span className="block text-xs mt-1">Aucun résultat pour les critères actuels.</span>
                                </td>
                            </tr>
                        ) : (
                            rows.map((row, rowIndex) => (
                                <tr
                                    key={rowIndex}
                                    className={`hover:bg-[var(--sfi-surface-2)] transition-colors group ${onRowClick ? 'cursor-pointer' : ''}`}
                                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                                >
                                    {columns.map((col, colIndex) => {
                                        let cellData;
                                        if (col.render) {
                                            cellData = col.render(row, rowIndex);
                                        } else if (typeof col.accessor === 'function') {
                                            cellData = col.accessor(row);
                                        } else {
                                            cellData = row[col.accessor];
                                        }
                                        return (
                                            <td key={colIndex} className={`px-5 py-3 align-top break-words ${col.className || ''} ${col.sticky ? 'sticky right-0 z-10 bg-[var(--sfi-surface)] group-hover:bg-[var(--sfi-surface-2)]' : ''}`}>
                                                {cellData}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
