import { XCircle } from "lucide-react";

/**
 * Composant réutilisable : bouton "Réinitialiser les filtres".
 * S'affiche uniquement si `actif` est true.
 *
 * Props :
 *  - actif    : boolean — affiche le bouton si true
 *  - onClick  : fonction appelée au clic
 *  - label    : texte du bouton (défaut : "Réinitialiser")
 */
function ResetFiltreButton({ actif, onClick, label = "Réinitialiser" }) {
    if (!actif) return null;

    return (
        <button
            onClick={onClick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-zinc-300 text-xs font-semibold hover:bg-red-500/15 hover:border-red-500/40 hover:text-red-400 transition-all cursor-pointer"
        >
            <XCircle className="w-3.5 h-3.5" />
            {label}
        </button>
    );
}

export default ResetFiltreButton;
