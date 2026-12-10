import { useRef, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Dropdown de sélection de filiale avec recherche interne.
 * Rendu aligné sur SelectClair (thème clair) : même déclencheur, même panneau.
 */
function FilialeDropdown({ listeFiliales = [], filiale, setFiliale }) {
    const dropdownRef = useRef(null);
    const [open, setOpen] = useState(false);
    const [filialeSearch, setFilialeSearch] = useState("");

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filialeOptions = listeFiliales.filter((f) =>
        (f.org_unit_path || "").toLowerCase().includes((filialeSearch || "").toLowerCase())
    );

    const selectedLabel = filiale ? (filiale.split("/").pop() || filiale) : "";

    const handleSelect = (path) => {
        setFiliale(path);
        setOpen(false);
        setFilialeSearch("");
    };

    return (
        <div className="ev-dd" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="ev-dd-trigger"
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className={selectedLabel ? "ev-dd-value" : "ev-dd-value is-empty"}>
                    {selectedLabel || "Toutes les filiales"}
                </span>
                <ChevronDown size={13} className={open ? "ev-dd-caret is-open" : "ev-dd-caret"} />
            </button>

            {open && (
                <div className="ev-dd-panel" role="listbox">
                    <input
                        type="text"
                        value={filialeSearch}
                        onChange={(e) => setFilialeSearch(e.target.value)}
                        placeholder="Rechercher une filiale…"
                        autoFocus
                        className="ev-dd-search"
                    />

                    <div className="ev-dd-list">
                        <button
                            type="button"
                            onClick={() => handleSelect("")}
                            className={filiale === "" ? "ev-dd-option is-active" : "ev-dd-option"}
                        >
                            Toutes les filiales
                        </button>

                        {filialeOptions.map((f, idx) => {
                            const path = f.org_unit_path || "";
                            const label = path.split("/").pop() || path;
                            return (
                                <button
                                    key={f.id ?? idx}
                                    type="button"
                                    onClick={() => handleSelect(path)}
                                    className={filiale === path ? "ev-dd-option is-active" : "ev-dd-option"}
                                >
                                    <span className="ev-dd-option-label">{label}</span>
                                    {path && path !== label ? (
                                        <span className="ev-dd-option-path">{path}</span>
                                    ) : null}
                                </button>
                            );
                        })}

                        {filialeOptions.length === 0 && (
                            <p className="ev-dd-empty">Aucune filiale trouvée</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default FilialeDropdown;
