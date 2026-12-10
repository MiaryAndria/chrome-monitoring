import { createPortal } from "react-dom";
import IAChatPanel from "./IAChatPanel";

/**
 * Modale de l'assistant IA global.
 * Toute la logique de conversation (envoi, streaming, historique, pièces
 * jointes, états de chargement, fermeture) vit dans IAChatPanel : la modale
 * ne gère que le portail, le fond et le cadrage.
 */
function IAChatModal({ ev = null, onClose }) {
    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
            style={{
                backgroundColor: "color-mix(in srgb, var(--sfi-navy) 45%, transparent)",
                animation: "modalFadeIn 200ms ease-out",
            }}
            onClick={onClose}
        >
            <div
                className="relative flex h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-[16px] shadow-[var(--sfi-shadow-lg)]"
                style={{ animation: "modalScaleUp 300ms cubic-bezier(0.16,1,0.3,1)" }}
                onClick={(e) => e.stopPropagation()}
            >
                <IAChatPanel ev={ev} onClose={onClose} />
            </div>
        </div>,
        document.body
    );
}

export default IAChatModal;
