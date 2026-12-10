import { useRef, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Composant réutilisable : dropdown de sélection.
 *
 * Props :
 *  - listeStatuts : tableau d'objets { id?, nom }
 *  - statut       : valeur sélectionnée (id si disponible, sinon nom), "" = tous
 *  - setStatut    : setter de la valeur
 *  - labelTous    : label de l'option "tous" (défaut : "Tous les statuts")
 */
function StatutDropdown({
    listeStatuts = [],
    statut,
    setStatut,
    labelTous = "Tous les statuts",
}) {
    const dropdownRef = useRef(null);
    // État interne — inutile de l'exposer au parent
    const [open, setOpen] = useState(false);

    // Valeur d'un item : son id s'il existe, sinon son nom (modèles, vendors…)
    const valeurItem = (s) => (s.id !== undefined ? s.id : s.nom);
    const itemSelectionne = listeStatuts.find((s) => valeurItem(s) === statut);
    const labelSelectionne =
        itemSelectionne?.nom || (typeof statut === "string" && statut) || labelTous;

    // Fermer en cliquant à l'extérieur
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (valeur) => {
        setStatut(valeur);
        setOpen(false);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm border transition-all duration-200 cursor-pointer focus:outline-none ${
                    statut !== "" && statut !== undefined && statut !== null
                        ? "bg-[var(--sfi-info-bg)] text-[var(--sfi-teal-700)] border-[var(--sfi-teal-500)] shadow-[var(--sfi-shadow)]"
                        : "bg-[var(--sfi-surface-2)] text-[var(--sfi-slate)] border-[var(--sfi-line)] hover:bg-[var(--sfi-surface-2)] hover:border-[var(--sfi-border)]"
                }`}
            >
                <span className="flex-1 text-left truncate">
                    {labelSelectionne}
                </span>
                <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                />
            </button>

            {open && (
                <div
                    className="absolute top-full left-0 mt-2 w-56 max-h-48 overflow-y-auto p-1 rounded-xl bg-[var(--sfi-surface-2)]/95 backdrop-blur-xl border border-[var(--sfi-line)] shadow-[0_20px_50px_-10px_rgba(9,64,90,0.22),0_0_30px_rgba(39,137,160,0.10)] z-[100]"
                    style={{ animation: "modalScaleUp 150ms cubic-bezier(0.16,1,0.3,1)" }}
                >
                    {/* Option "Tous" */}
                    <button
                        onClick={() => handleSelect("")}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all cursor-pointer ${
                            statut === ""
                                ? "bg-[var(--sfi-info-bg)] text-[var(--sfi-teal-700)]"
                                : "text-[var(--sfi-slate)] hover:bg-[var(--sfi-surface-2)] hover:text-[var(--sfi-navy)]"
                        }`}
                    >
                        {labelTous}
                    </button>

                    {listeStatuts.map((s, i) => {
                        const valeur = valeurItem(s);
                        const nom = s.nom || "";
                        return (
                            <button
                                key={s.id ?? i}
                                onClick={() => handleSelect(valeur)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all cursor-pointer ${
                                    statut === valeur
                                        ? "bg-[var(--sfi-info-bg)] text-[var(--sfi-teal-700)]"
                                        : "text-[var(--sfi-slate)] hover:bg-[var(--sfi-surface-2)] hover:text-[var(--sfi-navy)]"
                                }`}
                            >
                                <span className="font-medium">{nom}</span>
                            </button>
                        );
                    })}

                    {listeStatuts.length === 0 && (
                        <p className="text-xs text-[var(--sfi-placeholder)] text-center py-3">
                            Aucun statut trouvé
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

export default StatutDropdown;
