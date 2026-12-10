import { Printer } from "lucide-react";

function ImprimanteCard({ imp ,onClick}) {
    return (

        <div
            onClick={onClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onClick?.();
                }
            }} className="device-card group bg-[var(--sfi-warning-bg)] border-[var(--sfi-warning)]"
            style={{
                '--card-glow': 'radial-gradient(circle at top right, rgba(242, 184, 75, 0.08), transparent 70%)',
                '--card-border-hover': 'rgba(242, 184, 75, 0.5)',
                '--card-shadow': 'rgba(242, 184, 75, 0.2)'
            }}>
            {/* Icône + fabricant */}
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--sfi-warning-bg)] border border-[var(--sfi-warning)] flex items-center justify-center flex-shrink-0 group-hover:bg-[var(--sfi-warning-bg)] transition-colors">
                    <Printer className="w-5 h-5 text-[var(--sfi-warning-ink)]" />
                </div>
                <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--sfi-navy)] group-hover:text-[var(--sfi-warning-ink)] transition-colors truncate">
                        {imp.vendor || <span className="text-[var(--sfi-placeholder)] font-normal">Fabricant inconnu</span>}
                    </p>
                    <p className="text-xs text-[var(--sfi-placeholder)] truncate mt-0.5">
                        {imp.nom || "Modèle inconnu"}
                    </p>
                </div>
            </div>

            {/* Séparateur */}
            <div className="border-t border-[var(--sfi-line)]" />

            {/* VID / PID */}
            <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="bg-[var(--sfi-surface-2)] rounded-lg p-2.5 text-center border border-[var(--sfi-line)]">
                    <p className="text-[10px] text-[var(--sfi-placeholder)] uppercase font-semibold mb-0.5">VID</p>
                    <p className="text-xs font-mono font-bold text-[var(--sfi-slate)]">
                        {imp.vid ?? <span className="text-[var(--sfi-placeholder)]">—</span>}
                    </p>
                </div>
                <div className="bg-[var(--sfi-surface-2)] rounded-lg p-2.5 text-center border border-[var(--sfi-line)]">
                    <p className="text-[10px] text-[var(--sfi-placeholder)] uppercase font-semibold mb-0.5">PID</p>
                    <p className="text-xs font-mono font-bold text-[var(--sfi-slate)]">
                        {imp.pid ?? <span className="text-[var(--sfi-placeholder)]">—</span>}
                    </p>
                </div>
            </div>

            {/* ID interne */}
            <p className="text-[10px] text-[var(--sfi-placeholder)] font-mono text-center mt-2">
                #{imp.id}
            </p>
        </div>
    );
}
export default ImprimanteCard