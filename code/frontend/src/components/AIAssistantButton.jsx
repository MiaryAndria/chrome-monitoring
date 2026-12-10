import { useState } from "react";
import { Bot } from "lucide-react";
import IAChatModal from "../page/component/IAChatModal";

export default function AIAssistantButton() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex items-center justify-center w-14 h-14 rounded-full bg-[var(--sfi-surface)] text-[var(--sfi-navy)] border border-[var(--sfi-border)] shadow-[var(--sfi-shadow)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                style={{ position: "fixed", right: 40, bottom: 32, zIndex: 9999 }}
                aria-label="Ouvrir la messagerie IA"
                title="Assistant IA"
            >
                <Bot className="w-6 h-6" strokeWidth={1.6} />
            </button>

            {open && <IAChatModal onClose={() => setOpen(false)} />}
        </>
    );
}
