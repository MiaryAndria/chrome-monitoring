import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Dropdown clair, identique au panneau de Filiale (déclencheur + panneau).
 * Remplace les <select> natifs, dont le panneau est impossible à styler.
 * Le panneau s'ouvre toujours vers le bas.
 */
export default function SelectClair({ value, options, onChange, placeholder = "Tous", disabled = false }) {
    const [ouvert, setOuvert] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        if (!ouvert) return;
        const fermer = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOuvert(false);
        };
        document.addEventListener("mousedown", fermer);
        return () => document.removeEventListener("mousedown", fermer);
    }, [ouvert]);

    const courant = options.find((o) => String(o.value) === String(value));

    return (
        <div className="ev-dd" ref={ref}>
            <button
                type="button"
                className="ev-dd-trigger"
                onClick={() => !disabled && setOuvert((o) => !o)}
                aria-haspopup="listbox"
                aria-expanded={ouvert}
                disabled={disabled}
            >
                <span className={courant ? "ev-dd-value" : "ev-dd-value is-empty"}>
                    {courant ? courant.label : placeholder}
                </span>
                <ChevronDown size={13} className={ouvert ? "ev-dd-caret is-open" : "ev-dd-caret"} />
            </button>

            {ouvert && (
                <div className="ev-dd-panel" role="listbox">
                    {options.map((o) => (
                        <button
                            key={String(o.value)}
                            type="button"
                            role="option"
                            aria-selected={String(o.value) === String(value)}
                            className={String(o.value) === String(value) ? "ev-dd-option is-active" : "ev-dd-option"}
                            onClick={() => { onChange(o.value); setOuvert(false); }}
                        >
                            {o.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
