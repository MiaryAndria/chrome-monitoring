import { useRef, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Composant reutilisable : dropdown generique (meme style que StatutDropdown).
 *
 * Props :
 *  - options   : tableau d'objets { value, label }
 *  - value     : valeur selectionnee
 *  - onChange  : setter appele avec la nouvelle valeur
 *  - placeholder : texte affiche quand rien n'est selectionne
 *  - labelTous : si fourni, ajoute une option vide "labelTous" en premier
 */
function SelectDropdown({
    options = [],
    value,
    onChange,
    placeholder = "Selectionner",
    labelTous = null
}) {
    const dropdownRef = useRef(null);
    const [open, setOpen] = useState(false);

    const safeOptions = Array.isArray(options) ? options : [];

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    let label = placeholder;

    for (const option of safeOptions) {
        if (String(option.value) === String(value)) {
            label = option.label;
            break;
        }
    }

    if ((value === "" || value === null || value === undefined) && labelTous) {
        label = labelTous;
    }

    const actif = value !== "" && value !== null && value !== undefined;

    const choisir = (valeur) => {
        onChange(valeur);
        setOpen(false);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className={`flex items-center gap-2 w-full min-w-[180px] px-3 py-1.5 rounded-xl text-sm border transition-all duration-200 cursor-pointer focus:outline-none ${
                    actif
                        ? "bg-purple-500/15 text-purple-300 border-purple-500/40"
                        : "bg-zinc-900/60 text-zinc-400 border-white/10 hover:bg-zinc-800/80"
                }`}
            >
                <span className="flex-1 text-left truncate">{label}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
                <div className="absolute top-full left-0 mt-2 w-full max-h-48 overflow-y-auto p-1 rounded-xl bg-zinc-900/95 border border-white/10 shadow-xl z-[100]">

                    {labelTous && (
                        <button
                            type="button"
                            onClick={() => choisir("")}
                            className="w-full text-left px-3 py-2 rounded-lg text-xs text-zinc-400 hover:bg-white/5"
                        >
                            {labelTous}
                        </button>
                    )}

                    {safeOptions.map((option) => (
                        <button
                            type="button"
                            key={option.value}
                            onClick={() => choisir(option.value)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs ${
                                String(value) === String(option.value)
                                    ? "bg-purple-500/15 text-purple-300"
                                    : "text-zinc-400 hover:bg-white/5"
                            }`}
                        >
                            {option.label}
                        </button>
                    ))}

                    {safeOptions.length === 0 && (
                        <p className="text-xs text-zinc-600 text-center py-3">
                            Aucune option
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
export default SelectDropdown;
