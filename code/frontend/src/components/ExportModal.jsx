import { Download, FileText, FileSpreadsheet, X } from 'lucide-react';

function ExportModal({
    open,
    onClose,
    title = 'Exporter le rapport',
    subtitle = 'Choisissez le format de fichier',
    onExportPdf,
    onExportExcel,
}) {
    if (!open) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-header-left">
                        <div className="modal-icon">
                            <Download className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="modal-title">{title}</div>
                            <div className="modal-subtitle">{subtitle}</div>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={onClose}
                        aria-label="Fermer la fenêtre d'export"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="p-5 space-y-3">
                    <button
                        type="button"
                        onClick={onExportPdf}
                        className="w-full flex items-center justify-between gap-3 rounded-2xl border border-[var(--sfi-teal-500)] bg-gradient-to-r from-[var(--sfi-info-bg)] via-[var(--sfi-surface)] to-transparent px-4 py-3.5 text-left text-sm font-semibold text-[var(--sfi-teal-700)] shadow-[var(--sfi-shadow)] transition hover:border-[var(--sfi-teal-500)] hover:bg-[var(--sfi-info-bg)]"
                    >
                        <span className="flex items-center gap-3">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--sfi-teal-500)] bg-[var(--sfi-info-bg)] text-[var(--sfi-teal-700)]">
                                <FileText className="w-4 h-4" />
                            </span>
                            Exporter en PDF
                        </span>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--sfi-teal-700)]">PDF</span>
                    </button>

                    <button
                        type="button"
                        onClick={onExportExcel}
                        className="w-full flex items-center justify-between gap-3 rounded-2xl border border-[var(--sfi-success)] bg-gradient-to-r from-[var(--sfi-success-bg)] via-[var(--sfi-surface)] to-transparent px-4 py-3.5 text-left text-sm font-semibold text-[var(--sfi-success-ink)] shadow-[0_0_18px_rgba(116,214,183,0.08)] transition hover:border-[var(--sfi-success)] hover:bg-[var(--sfi-success-bg)]"
                    >
                        <span className="flex items-center gap-3">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--sfi-success)] bg-[var(--sfi-success-bg)] text-[var(--sfi-success-ink)]">
                                <FileSpreadsheet className="w-4 h-4" />
                            </span>
                            Exporter en Excel
                        </span>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--sfi-success-ink)]">XLSX</span>
                    </button>
                </div>

                <div className="modal-footer">
                    <button type="button" className="modal-close-action-btn" onClick={onClose}>
                        Fermer
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ExportModal;
