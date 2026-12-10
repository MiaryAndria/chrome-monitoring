import { useEffect, useRef, useState } from "react";
import { FileDown, FileOutput, FileSpreadsheet } from "lucide-react";
import { telechargerFichier } from "../../fonction/exportFonction";

/**
 * Export du résultat de comparaison : bouton + menu PDF / Excel.
 */
export default function ComparaisonExport({ comparaisonId, disabled = false, className = "" }) {
    const [ouvert, setOuvert] = useState(false);
    const [enCours, setEnCours] = useState(false);
    const [erreur, setErreur] = useState("");
    const ref = useRef(null);

    useEffect(() => {
        const fermer = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOuvert(false);
        };
        document.addEventListener("mousedown", fermer);
        return () => document.removeEventListener("mousedown", fermer);
    }, []);

    // Nom du fichier exporté
    const getNomFichier = (format) => {
        const extension = format === "pdf" ? "pdf" : "xlsx";
        return `comparaison_${comparaisonId}.${extension}`;
    };

    const exporter = async (format) => {
        if (!comparaisonId || enCours) return;

        setErreur("");
        setEnCours(true);
        try {
            await telechargerFichier(
                `/comparaison/${comparaisonId}/export/${format}`,
                getNomFichier(format)
            );
            setOuvert(false);
        } catch (e) {
            console.error(e);
            setErreur("Erreur lors de l'export.");
        } finally {
            setEnCours(false);
        }
    };

    return (
        <div className={`cmpexport ${className}`} ref={ref}>
            <button
                type="button"
                className="ev-btn ev-btn--ghost"
                onClick={() => setOuvert((v) => !v)}
                disabled={disabled || !comparaisonId || enCours}
            >
                <FileOutput size={14} />
                {enCours ? "Export…" : "Exporter résultat"}
            </button>

            {ouvert ? (
                <div className="cmpexport-menu" role="menu">
                    <button type="button" role="menuitem" onClick={() => exporter("pdf")}>
                        <FileDown size={13} /> PDF
                    </button>
                    <button type="button" role="menuitem" onClick={() => exporter("excel")}>
                        <FileSpreadsheet size={13} /> Excel
                    </button>
                </div>
            ) : null}

            {erreur ? <p className="cmpexport-error">{erreur}</p> : null}
        </div>
    );
}
