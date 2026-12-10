import { LayoutGrid, List } from "lucide-react";

/**
 * Composant réutilisable : toggle grille / tableau.
 *
 * Props :
 *  - viewMode    : "grid" | "table"
 *  - setViewMode : setter du mode de vue
 */
function ViewModeToggle({ viewMode, setViewMode }) {
    return (
        <div className="flex bg-[var(--sfi-surface-2)] rounded-lg p-1 border border-[var(--sfi-line)]">
            <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-md transition-colors ${
                    viewMode === "grid"
                        ? "bg-[var(--sfi-teal-700)] text-[var(--sfi-surface)]"
                        : "text-[var(--sfi-placeholder)] hover:text-[var(--sfi-slate)]"
                }`}
                title="Vue en grille"
            >
                <LayoutGrid className="w-4 h-4" />
            </button>
            <button
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded-md transition-colors ${
                    viewMode === "table"
                        ? "bg-[var(--sfi-teal-700)] text-[var(--sfi-surface)]"
                        : "text-[var(--sfi-placeholder)] hover:text-[var(--sfi-slate)]"
                }`}
                title="Vue en tableau"
            >
                <List className="w-4 h-4" />
            </button>
        </div>
    );
}

export default ViewModeToggle;
