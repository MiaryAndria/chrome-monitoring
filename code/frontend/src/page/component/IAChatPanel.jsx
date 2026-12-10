import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, Paperclip, Send, Sparkles, X } from "lucide-react";
import { IAChatStreamEvenement } from "../../fonction/iaEvenementFonction";
import { IAChatGlobalStream } from "../../fonction/iaGlobalFonction";
import MarkdownLite from "./MarkdownLite";

const TAILLE_MAX_PIECE = 10 * 1024 * 1024;
const TAILLE_MAX_TOTALE = 18 * 1024 * 1024;
const MAX_PIECES = 10;

const MIME_PAR_EXTENSION = {
    pdf: "application/pdf",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
    bmp: "image/bmp",
    svg: "image/svg+xml",
    txt: "text/plain",
    log: "text/plain",
    md: "text/markdown",
    csv: "text/csv",
    json: "application/json",
    xml: "application/xml",
    html: "text/html",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    odt: "application/vnd.oasis.opendocument.text",
    rtf: "application/rtf",
    mp3: "audio/mp3",
    wav: "audio/wav",
    ogg: "audio/ogg",
    flac: "audio/flac",
    aac: "audio/aac",
    mp4: "video/mp4",
    webm: "video/webm",
    mov: "video/mov",
    avi: "video/avi",
};

const SUGGESTION_TYPES_CRASH = {
    label: "Types de crash ChromeOS",
    description: "Causes et explications",
    prompt: "Quels sont les types de crash ChromeOS et leurs causes ?",
};

const SUGGESTION_PREVENTION = {
    label: "Prévenir les pannes",
    description: "Bonnes pratiques",
    prompt: "Quelles bonnes pratiques pour prévenir les pannes ?",
};

const SUGGESTIONS = [
    {
        label: "Diagnostic complet de l'événement",
        description: "Cause probable · Prévention · Conséquences",
        prompt: "Analyse cet événement et réponds aux trois points suivants : Quelle est la cause probable ? Comment éviter que cela se reproduise ? Quelles seraient les conséquences si le problème n’était pas traité ?",
    },
    SUGGESTION_TYPES_CRASH,
    SUGGESTION_PREVENTION,
];

const GENERAL_SUGGESTIONS = [
    {
        label: "Diagnostic complet du parc",
        description: "Points de vigilance · Prévention",
        prompt: "Dresse un diagnostic complet du parc : identifie les points de vigilance, les causes récurrentes de panne et les actions de prévention prioritaires.",
    },
    SUGGESTION_TYPES_CRASH,
    SUGGESTION_PREVENTION,
];

function formaterTaille(octets) {
    if (octets < 1024) return `${octets} o`;
    if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`;
    return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
}

function trouverMime(fichier) {
    if (fichier.type) return fichier.type;
    const nom = fichier.name || "";
    if (!nom.includes(".")) return "application/octet-stream";
    const extension = nom.split(".").pop().toLowerCase();
    return MIME_PAR_EXTENSION[extension] || "application/octet-stream";
}

function lireFichierBase64(fichier) {
    return new Promise((resolve, reject) => {
        const lecteur = new FileReader();
        lecteur.onload = () => {
            const resultat = lecteur.result || "";
            const index = resultat.indexOf(",");
            resolve(index >= 0 ? resultat.slice(index + 1) : resultat);
        };
        lecteur.onerror = () => reject(new Error("Lecture du fichier impossible."));
        lecteur.readAsDataURL(fichier);
    });
}

function findSecondHeadingIndex(text) {
    const regex = /^##\s+/gm;
    let count = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
        count += 1;
        if (count === 2) return match.index;
    }
    return -1;
}

function AssistantMessage({ content, streaming }) {
    const [expanded, setExpanded] = useState(false);
    const split = !streaming && content.length > 1600 ? findSecondHeadingIndex(content) : -1;
    const preview = split > 0 ? content.slice(0, split) : content;
    const suite = split > 0 ? content.slice(split) : "";

    return (
        <div className="space-y-2">
            <MarkdownLite text={streaming ? `${preview} ▍` : preview} />
            {suite && (
                <>
                    {expanded && <MarkdownLite text={suite} />}
                    <button
                        onClick={() => setExpanded((v) => !v)}
                        className="cursor-pointer rounded-full border border-[var(--sfi-border)] bg-[var(--sfi-surface)] px-3 py-1.5 text-[11px] font-medium text-[var(--sfi-teal-700)] transition-colors hover:bg-[var(--sfi-info-bg)] focus-visible:shadow-[var(--sfi-focus)] focus-visible:outline-none"
                    >
                        {expanded ? "Réduire l'analyse" : "Afficher l'analyse détaillée"}
                    </button>
                </>
            )}
        </div>
    );
}

function IAChatPanel({ ev = null, onClose }) {
    const general = !ev;
    const suggestions = general ? GENERAL_SUGGESTIONS : SUGGESTIONS;
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [erreur, setErreur] = useState(null);
    const [pieces, setPieces] = useState([]);
    const [erreurPiece, setErreurPiece] = useState(null);
    const [survol, setSurvol] = useState(false);

    const scrollRef = useRef(null);
    const inputRef = useRef(null);
    const fichierRef = useRef(null);

    useEffect(() => {
        scrollRef.current?.scrollTo({
            top: scrollRef.current.scrollHeight,
            behavior: "smooth",
        });
    }, [messages, loading]);

    useEffect(() => {
        inputRef.current?.focus();
        if (!onClose) return;
        const onKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    const ajouterFichiers = async (listeFichiers) => {
        const fichiers = Array.from(listeFichiers || []);
        if (fichiers.length === 0) return;
        setErreurPiece(null);

        let total = 0;
        for (const piece of pieces) {
            total += piece.size;
        }
        let nombre = pieces.length;
        const nouvelles = [];

        for (const fichier of fichiers) {
            if (nombre >= MAX_PIECES) {
                setErreurPiece(`Maximum ${MAX_PIECES} fichiers par message.`);
                break;
            }
            if (fichier.size > TAILLE_MAX_PIECE) {
                setErreurPiece(`« ${fichier.name} » dépasse 10 Mo.`);
                continue;
            }
            if (total + fichier.size > TAILLE_MAX_TOTALE) {
                setErreurPiece("Le total des pièces jointes est limité à 18 Mo.");
                break;
            }
            try {
                const data = await lireFichierBase64(fichier);
                nouvelles.push({
                    id: `${Date.now()}-${nombre}-${fichier.name}`,
                    name: fichier.name,
                    mime_type: trouverMime(fichier),
                    size: fichier.size,
                    data,
                });
                total += fichier.size;
                nombre += 1;
            } catch (e) {
                setErreurPiece(e?.message || "Lecture du fichier impossible.");
            }
        }

        if (nouvelles.length > 0) {
            setPieces((precedent) => [...precedent, ...nouvelles]);
        }
        if (fichierRef.current) fichierRef.current.value = "";
    };

    const retirerPiece = (id) => {
        setPieces((precedent) => precedent.filter((piece) => piece.id !== id));
    };

    const envoyer = async (texte) => {
        const contenu = (texte ?? input).trim();
        if ((!contenu && pieces.length === 0) || loading) return;

        const piecesMessage = pieces.map((piece) => ({
            name: piece.name,
            mime_type: piece.mime_type,
            data: piece.data,
        }));
        const historique = [
            ...messages,
            { role: "user", content: contenu, attachments: piecesMessage },
        ];
        setMessages([...historique, { role: "assistant", content: "" }]);
        setInput("");
        setPieces([]);
        setErreur(null);
        setErreurPiece(null);
        setLoading(true);

        let accumule = "";

        const appeler = ev
            ? (msgs, cb) => IAChatStreamEvenement(ev.id, msgs, cb)
            : (msgs, cb) => IAChatGlobalStream(msgs, cb);

        try {
            await appeler(historique, (_morceau, total) => {
                accumule = total;
                setMessages([...historique, { role: "assistant", content: total }]);
            });

            if (!accumule.trim()) {
                setMessages(historique);
                setErreur("Aucune réponse reçue. Réessayez.");
            }
        } catch (e) {
            console.log(e);
            setMessages(
                accumule.trim()
                    ? [...historique, { role: "assistant", content: accumule }]
                    : historique
            );
            setErreur(e?.message || "L'assistant est momentanément indisponible. Réessayez.");
        } finally {
            setLoading(false);
        }
    };

    const onKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            envoyer();
        }
    };

    return (
        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[16px] bg-[var(--sfi-surface)] text-[var(--sfi-slate)]">
            <header className="shrink-0 border-b border-[var(--sfi-line)] px-5 pb-4 pt-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="max-w-[34ch] text-[15px] font-semibold uppercase leading-[1.35] tracking-[0.055em] text-[var(--sfi-navy)] sm:text-[16px]">
                            {general
                                ? "L’agent IA qui vous accompagne dans votre parcours dans notre parc"
                                : "L’agent IA qui vous accompagne dans votre diagnostic"}
                        </h3>
                        <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--sfi-slate)]">
                            Analysez les causes et les conséquences en un clic.
                        </p>
                    </div>
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--sfi-muted)] transition-colors hover:bg-[var(--sfi-surface-2)] hover:text-[var(--sfi-navy)] focus-visible:shadow-[var(--sfi-focus)] focus-visible:outline-none"
                            aria-label="Fermer"
                            title="Fermer"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </header>

            <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
                {messages.length === 0 && (
                    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--sfi-surface-2)] text-[var(--sfi-teal-700)]">
                            <Bot className="h-5 w-5" strokeWidth={1.7} />
                        </div>
                        <p className="text-[13px] font-medium text-[var(--sfi-navy)]">
                            {general
                                ? "Posez votre question sur ChromeOS ou le parc."
                                : "Posez une question sur cet événement."}
                        </p>
                        <p className="max-w-[36ch] text-[11.5px] leading-relaxed text-[var(--sfi-slate)]">
                            {general
                                ? "Expliquez un crash, comparez des appareils ou demandez conseil."
                                : "L’agent vous guide : cause probable, prévention, conséquences."}
                        </p>
                    </div>
                )}

                {messages.map((m, i) => {
                    if (m.role === "assistant" && m.content.trim() === "") return null;
                    return (
                        <div
                            key={i}
                            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`max-w-[88%] rounded-2xl px-3.5 text-[13px] leading-relaxed ${m.role === "user"
                                        ? "rounded-tr-md border border-[var(--sfi-border)] bg-[var(--sfi-bg)] py-2.5 text-[var(--sfi-navy)] whitespace-pre-wrap"
                                        : "rounded-tl-md border border-[var(--sfi-line)] bg-[var(--sfi-surface-2)] py-3 text-[var(--sfi-slate)]"
                                    }`}
                            >
                                {m.role === "assistant" ? (
                                    <AssistantMessage
                                        content={m.content}
                                        streaming={loading && i === messages.length - 1}
                                    />
                                ) : (
                                    <div className="space-y-1.5">
                                        {m.attachments?.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {m.attachments.map((piece, j) => (
                                                    <span
                                                        key={j}
                                                        className="flex items-center gap-1 rounded-md border border-[var(--sfi-border)] bg-[var(--sfi-surface)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--sfi-teal-700)]"
                                                    >
                                                        <Paperclip className="h-3 w-3 shrink-0" />
                                                        <span className="max-w-[160px] truncate">{piece.name}</span>
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                        {m.content}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}

                {loading && messages[messages.length - 1]?.content?.trim() === "" && (
                    <div className="flex justify-start">
                        <div className="flex items-center gap-2 rounded-2xl rounded-tl-md border border-[var(--sfi-line)] bg-[var(--sfi-surface-2)] px-3.5 py-3 text-[12.5px] text-[var(--sfi-slate)]">
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--sfi-teal-500)]" />
                            Analyse en cours…
                        </div>
                    </div>
                )}

                {erreur && (
                    <p className="mx-auto max-w-[90%] rounded-lg bg-[var(--sfi-critical-bg)] px-3 py-2 text-center text-[11.5px] text-[var(--sfi-critical-ink)]">
                        {erreur}
                    </p>
                )}
            </div>

            <div
                className={`shrink-0 space-y-2.5 border-t border-[var(--sfi-line)] px-4 py-3.5 transition-colors ${survol ? "bg-[var(--sfi-info-bg)]" : "bg-[var(--sfi-surface)]"}`}
                onDragOver={(e) => {
                    e.preventDefault();
                    setSurvol(true);
                }}
                onDragLeave={() => setSurvol(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setSurvol(false);
                    ajouterFichiers(e.dataTransfer.files);
                }}
            >
                <div className="flex flex-wrap gap-1.5">
                    {suggestions.map((s) => (
                        <button
                            key={s.label}
                            onClick={() => envoyer(s.prompt)}
                            disabled={loading}
                            title={s.description}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--sfi-line)] bg-[var(--sfi-surface-2)] px-3 py-1.5 text-[11px] font-medium text-[var(--sfi-teal-700)] transition-colors hover:border-[var(--sfi-border)] hover:bg-[var(--sfi-info-bg)] focus-visible:shadow-[var(--sfi-focus)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45"
                        >
                            <Sparkles className="h-3 w-3 shrink-0 text-[var(--sfi-teal-500)]" />
                            {s.label}
                        </button>
                    ))}
                </div>
                {pieces.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {pieces.map((piece) => (
                            <span
                                key={piece.id}
                                className="flex max-w-full items-center gap-1.5 rounded-lg border border-[var(--sfi-border)] bg-[var(--sfi-surface)] px-2 py-1 text-[11px] text-[var(--sfi-slate)]"
                            >
                                <Paperclip className="h-3 w-3 shrink-0 text-[var(--sfi-teal-500)]" />
                                <span className="max-w-[170px] truncate">{piece.name}</span>
                                <span className="sfi-mono shrink-0 text-[10px] text-[var(--sfi-muted)]">{formaterTaille(piece.size)}</span>
                                <button
                                    onClick={() => retirerPiece(piece.id)}
                                    className="cursor-pointer text-[var(--sfi-muted)] transition-colors hover:text-[var(--sfi-critical-ink)]"
                                    aria-label={`Retirer ${piece.name}`}
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        ))}
                    </div>
                )}
                {erreurPiece && (
                    <p className="text-[11px] text-[var(--sfi-critical-ink)]">{erreurPiece}</p>
                )}
                <div className="flex items-end gap-2">
                    <input
                        ref={fichierRef}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => ajouterFichiers(e.target.files)}
                    />
                    <button
                        onClick={() => fichierRef.current?.click()}
                        disabled={loading}
                        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--sfi-border)] bg-[var(--sfi-surface)] text-[var(--sfi-slate)] transition-colors hover:border-[var(--sfi-teal-500)] hover:text-[var(--sfi-teal-700)] focus-visible:shadow-[var(--sfi-focus)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Joindre des fichiers"
                        title="Joindre des fichiers (PDF, images, documents…)"
                    >
                        <Paperclip className="h-4 w-4" />
                    </button>
                    <textarea
                        ref={inputRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={onKeyDown}
                        rows={1}
                        placeholder={survol ? "Déposez vos fichiers ici…" : "Posez votre question…"}
                        className="min-h-10 flex-1 resize-none rounded-[10px] border border-[var(--sfi-border)] bg-[var(--sfi-surface)] px-3 py-2.5 text-[13px] text-[var(--sfi-navy)] transition-shadow placeholder:text-[var(--sfi-placeholder)] focus:border-[var(--sfi-teal-500)] focus:shadow-[var(--sfi-focus)] focus:outline-none"
                    />
                    <button
                        onClick={() => envoyer()}
                        disabled={loading || (!input.trim() && pieces.length === 0)}
                        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[var(--sfi-navy)] text-[var(--sfi-on-dark)] transition-colors hover:bg-[var(--sfi-navy-hover)] focus-visible:shadow-[var(--sfi-focus)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Envoyer"
                    >
                        <Send className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default IAChatPanel;
