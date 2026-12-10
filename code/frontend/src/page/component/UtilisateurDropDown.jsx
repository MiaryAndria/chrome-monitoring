import { useRef, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Composant réutilisable : dropdown de sélection de statut.
 *
 * Props :
 *  - listeStatuts : tableau d'objets { nom, id? }
 *  - statut       : valeur sélectionnée (nom du statut), "" = tous
 *  - setStatut    : setter de la valeur
 *  - labelTous    : label de l'option "tous" (défaut : "Tous les statuts")
 */
function UtilisateurDropDown({
    listeUtilisateurRecent = [],
    utilisateurRecent,
    setUtilisateurRecent,
    labelTous = "Tous les utilisateur recents",
}) {
    const dropdownRef = useRef(null);
    // État interne — inutile de l'exposer au parent
    const [open, setOpen] = useState(false);
    const [userSearch, setUserSearch] = useState("");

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

    const handleSelect = (nom) => {
        setUtilisateurRecent(nom);
        setUserSearch("");
        setOpen(false);
    };

    const optionsFiltrees = listeUtilisateurRecent.filter((l) =>
        (l.email || "").toLowerCase().includes((userSearch || "").toLowerCase())
    );

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm border transition-all duration-200 cursor-pointer focus:outline-none ${utilisateurRecent
                        ? "bg-[var(--sfi-info-bg)] text-[var(--sfi-teal-700)] border-[var(--sfi-teal-500)] shadow-[var(--sfi-shadow)]"
                        : "bg-[var(--sfi-surface-2)] text-[var(--sfi-slate)] border-[var(--sfi-line)] hover:bg-[var(--sfi-surface-2)] hover:border-[var(--sfi-border)]"
                    }`}
            >
                <span className="flex-1 text-left truncate">
                    {utilisateurRecent || labelTous}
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
                    <div className="p-2 border-b border-[var(--sfi-line)]">
                        <input
                            type="text"
                            value={userSearch}
                            onChange={(e) => setUserSearch(e.target.value)}
                            placeholder="Rechercher un utilisateur..."
                            autoFocus
                            className="w-full px-3 py-1.5 rounded-lg bg-[var(--sfi-surface-2)] border border-[var(--sfi-line)] text-[var(--sfi-navy)] text-xs placeholder-[var(--sfi-placeholder)] focus:outline-none focus:border-[var(--sfi-teal-500)] transition-all"
                        />
                    </div>
                    {/* Option "Tous" */}
                    <button
                        onClick={() => handleSelect("")}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all cursor-pointer ${utilisateurRecent === ""
                                ? "bg-[var(--sfi-info-bg)] text-[var(--sfi-teal-700)]"
                                : "text-[var(--sfi-slate)] hover:bg-[var(--sfi-surface-2)] hover:text-[var(--sfi-navy)]"
                            }`}
                    >
                        {labelTous}
                    </button>

                    {optionsFiltrees.map((l, i) => {
                        const nom = l.email || "";
                        return (
                            <button
                                key={l.id ?? i}
                                onClick={() => handleSelect(nom)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all cursor-pointer ${utilisateurRecent === nom
                                        ? "bg-[var(--sfi-info-bg)] text-[var(--sfi-teal-700)]"
                                        : "text-[var(--sfi-slate)] hover:bg-[var(--sfi-surface-2)] hover:text-[var(--sfi-navy)]"
                                    }`}
                            >
                                <span className="font-medium">{nom}</span>
                            </button>
                        );
                    })}

                    {optionsFiltrees.length === 0 && (
                        <p className="text-xs text-[var(--sfi-placeholder)] text-center py-3">
                            Aucun utilisateur trouvé
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

export default UtilisateurDropDown;
