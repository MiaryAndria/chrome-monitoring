import api_service from '../../api/api_service';

export const formatBytes = (bytes) => {
    if (!bytes && bytes !== 0) return 'N/A';
    const num = typeof bytes === 'string' ? parseInt(bytes) : bytes;
    if (isNaN(num) || num === 0) return '0 B';
    const sizes = ['B', 'Ko', 'Mo', 'Go', 'To'];
    const i = Math.floor(Math.log(num) / Math.log(1000));
    return `${(num / Math.pow(1000, i)).toFixed(i > 2 ? 2 : 0)} ${sizes[i]}`;
};

export const tempTone = (temperature) => {
    const value = Number(temperature);
    if (!Number.isFinite(value)) return "";
    if (value < 50) return "is-ok";
    if (value < 70) return "is-warn";
    return "is-hot";
};

export const humanizeKey = (key) => (
    key
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase())
);

export const formatField = (value) => {
    if (value === null || value === undefined) return "—";
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
};

/* Classe CSS du badge de statut à partir de l'IDENTIFIANT (stable même si le
   libellé est renommé) ; null si l'id est inconnu. */
export const statutClasseParId = (id) => {
    const n = Number(id);
    if (n === 1) return "is-active";
    if (n === 2) return "is-warning";
    if (n === 3 || n === 4) return "is-neutral";
    return null;
};

export const statutClasse = (valeur) => {
    const statut = String(valeur || "INCONNU").toUpperCase();
    if (statut === "ACTIVE") return "is-active";
    if (statut === "DELINQUENT") return "is-warning";
    if (statut === "DISABLED" || statut === "DEPROVISIONED") return "is-neutral";
    return "is-neutral";
};

export const parseUtilisateurs = (valeur) => {
    if (!valeur) return [];
    if (Array.isArray(valeur)) return valeur.filter(Boolean);
    return String(valeur)
        .split(/[,;\n]+/)
        .map((u) => u.trim())
        .filter(Boolean);
};

export const formatSecondes = (valeur) => {
    if (valeur === null || valeur === undefined || valeur === "") return "—";
    const n = Number(valeur);
    if (!Number.isFinite(n)) return "—";
    if (n >= 60) {
        const minutes = Math.floor(n / 60);
        const secondes = Math.round(n % 60);
        return `${minutes}m ${String(secondes).padStart(2, "0")}s`;
    }
    return `${Number.isInteger(n) ? n : n.toFixed(1)}s`;
};

export const tonStatut = (statut) => {
    const cle = String(statut || "").toUpperCase();
    if (cle === "TERMINER") return "success";
    if (cle === "ECHEC") return "danger";
    if (cle === "EN_COURS" || cle === "COMMENCER") return "warning";
    return "neutral";
};

const LIBELLES_STATUT = {
    TERMINER: "Terminé",
    ECHEC: "Échec",
    EN_COURS: "En cours",
    COMMENCER: "Commencé",
};

export const libelleStatut = (statut) => {
    if (!statut) return '—';
    const cle = String(statut).toUpperCase();
    return LIBELLES_STATUT[cle] || String(statut).replace(/_/g, ' ');
};

export function ago(date) {
    if (!date) return "";
    const diff = Math.max(0, Date.now() - new Date(date).getTime());
    const min = Math.floor(diff / 60000);
    if (min < 1) return "à l'instant";
    if (min < 60) return `il y a ${min} min`;
    const h = Math.floor(min / 60);
    if (h < 24) return `il y a ${h} h`;
    return `il y a ${Math.floor(h / 24)} j`;
}

export function chipType(type) {
    const raw = String(type || "").replace("ALERTE_", "");
    return { label: raw || "ALERTE", warm: /TEMP/i.test(raw) };
}

export function StatutBadge({ statut }) {
    return (
        <span className={`sy-badge sy-badge--${tonStatut(statut)}`}>
            <span className="sy-badge-dot" aria-hidden="true" />
            {libelleStatut(statut)}
        </span>
    );
}

export function formatDuree(valeur) {
    if (valeur === null || valeur === undefined || valeur === '') return '—';
    const n = Number(valeur);
    if (!Number.isFinite(n)) return '—';
    if (n < 90) return `${Math.round(n)}s`;
    const minutes = Math.floor(n / 60);
    const secondes = Math.round(n % 60);
    return `${minutes}m ${String(secondes).padStart(2, '0')}s`;
}

/** Durée « humaine » écoulée depuis un instant (ex. « 3 min », « 2 j »). */
export function formatInactivite(millisecondes) {
    const n = Number(millisecondes);
    if (!Number.isFinite(n) || n < 0) return '—';
    const secondes = Math.round(n / 1000);
    if (secondes < 60) return `${secondes} s`;
    const minutes = Math.floor(secondes / 60);
    if (minutes < 60) return `${minutes} min`;
    const heures = Math.floor(minutes / 60);
    if (heures < 24) return `${heures} h`;
    return `${Math.floor(heures / 24)} j`;
}

/**
 * Convertit un horodatage du journal en Date.
 *
 * Le backend écrit ses dates en UTC. Les anciennes lignes sont naïves
 * (« 2026-12-08T05:23:38 ») et `new Date()` les interpréterait comme heure
 * locale du navigateur : avec un navigateur en UTC+3, la synchro semblait
 * inactive 3 h de plus que la réalité. On force donc UTC quand aucun fuseau
 * n'est présent.
 */
export function parseHorodatage(valeur) {
    if (!valeur) return null;
    const texte = String(valeur).trim();
    if (!texte) return null;
    const sansFuseau = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(texte);
    const date = new Date(sansFuseau ? `${texte.replace(' ', 'T')}Z` : texte);
    return Number.isNaN(date.getTime()) ? null : date;
}

/** Le journal peut arriver en objet JSON (jsonb) ou, selon le driver, en chaîne JSON. */
export function normaliserJournal(journal) {
    if (!journal) return {};
    if (typeof journal === 'string') {
        try {
            return JSON.parse(journal);
        } catch {
            return {};
        }
    }
    return journal;
}

/** Récupère les étapes depuis journal.etapes_s et les lignes de log « [étape] 12.3s ». */
export function extraireEtapes(journalBrut) {
    const journal = normaliserJournal(journalBrut);
    const etapes = {};

    (journal.logs || []).forEach((log) => {
        const match = /^\[([^\]]+)\]\s*([\d.,]+)\s*s$/.exec(String(log?.message || '').trim());
        if (!match) return;
        const valeur = Number(match[2].replace(',', '.'));
        if (Number.isFinite(valeur)) etapes[match[1]] = valeur;
    });

    Object.entries(journal.etapes_s || {}).forEach(([cle, valeur]) => {
        const n = Number(valeur);
        if (Number.isFinite(n)) etapes[cle] = n;
    });

    return etapes;
}

export const humaniserEtape = (cle) => String(cle)
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());

// export const formatBytes = (bytes) => {
//     if (!bytes && bytes !== 0) return 'N/A';
//     const num = typeof bytes === 'string' ? parseInt(bytes) : bytes;
//     if (isNaN(num) || num === 0) return '0 B';
//     const sizes = ['B', 'Ko', 'Mo', 'Go', 'To'];
//     const i = Math.floor(Math.log(num) / Math.log(1024));
//     return `${(num / Math.pow(1024, i)).toFixed(i > 2 ? 2 : 0)} ${sizes[i]}`;
// };

export const copyToClipboard = async (texte) => {
    if (!texte) return false;
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(texte);
            return true;
        }
    } catch {
        // clipboard indisponible : on passe au fallback
    }
    try {
        const zone = document.createElement('textarea');
        zone.value = texte;
        zone.setAttribute('readonly', '');
        zone.style.position = 'fixed';
        zone.style.top = '-1000px';
        document.body.appendChild(zone);
        zone.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(zone);
        return ok;
    } catch {
        return false;
    }
};

export const cleanLabel = (label) => {
    if (!label) return 'Inconnu';
    return label.replace(/\n/g, '').trim();
};

export const getTempStyle = (temp) => {
    if (temp < 40) return { text: 'text-[var(--sfi-success-ink)]', bg: 'bg-[var(--sfi-success-bg)]', border: 'border-[var(--sfi-success)]', bar: 'bg-[var(--sfi-success)]' };
    if (temp < 55) return { text: 'text-[var(--sfi-info-ink)]', bg: 'bg-[var(--sfi-info-bg)]', border: 'border-[var(--sfi-teal-500)]', bar: 'bg-[var(--sfi-teal-500)]' };
    if (temp < 70) return { text: 'text-[var(--sfi-warning-ink)]', bg: 'bg-[var(--sfi-warning-bg)]', border: 'border-[var(--sfi-warning)]', bar: 'bg-[var(--sfi-warning)]' };
    return { text: 'text-[var(--sfi-critical-ink)]', bg: 'bg-[var(--sfi-critical-bg)]', border: 'border-[var(--sfi-critical)]', bar: 'bg-[var(--sfi-critical)]' };
};

export const formatDate = (dateStr) => {
    if (!dateStr) return null;
    try {
        return new Date(dateStr).toLocaleString('fr-FR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    } catch { return dateStr; }
};

const ADMIN_TIMEZONE = import.meta.env.VITE_ADMIN_TIMEZONE || 'Indian/Antananarivo';

export const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    try {
        return new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit',
            hour12: false,
            timeZone: ADMIN_TIMEZONE
        }).format(new Date(dateStr));
    } catch {
        return dateStr;
    }
};

export const usagePercent = (free, total) => {
    const f = parseInt(free), t = parseInt(total);
    if (isNaN(f) || isNaN(t) || t === 0) return null;
    return Math.round(((t - f) / t) * 100);   // (total - libre) / total * 100
};

export const formatDuration = (seconds) => {
    if (seconds === null || seconds === undefined) return '—';

    const total = Math.max(0, Math.floor(seconds));
    const jours = Math.floor(total / 86400);
    const heures = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);

    if (jours > 0) return `${jours} j ${heures} h`;
    if (heures > 0) return `${heures} h ${minutes} min`;
    return `${minutes} min`;
};

export const formatMinutes = (minutes) => {
    if (minutes === null || minutes === undefined) return '—';
    return formatDuration(Math.round(Number(minutes) * 60));
};

export const getUtilColor = (pct) => {
    if (pct < 30) return 'text-[var(--sfi-success-ink)]';
    if (pct < 60) return 'text-[var(--sfi-info-ink)]';
    if (pct < 85) return 'text-[var(--sfi-warning-ink)]';
    return 'text-[var(--sfi-critical-ink)]';
};

export const getUtilBarColor = (pct) => {
    if (pct < 30) return 'bg-[var(--sfi-success)]';
    if (pct < 60) return 'bg-[var(--sfi-teal-500)]';
    if (pct < 85) return 'bg-[var(--sfi-warning)]';
    return 'bg-[var(--sfi-critical)]';
};

const showExportSuccess = (message, fileType) => {
    const toast = document.createElement('div');
    toast.style.position = 'fixed';
    toast.style.right = '24px';
    toast.style.top = '82px';
    toast.style.zIndex = '99999';
    toast.style.background = 'var(--sfi-success, #74D6B7)';
    toast.style.color = '#09405A';
    toast.style.borderRadius = '12px';
    toast.style.padding = '14px 18px';
    toast.style.boxShadow = '0 12px 30px rgba(9, 64, 90, 0.28)';
    toast.style.fontSize = '14px';
    toast.style.fontFamily = 'var(--sfi-font)';
    toast.style.fontWeight = '600';
    toast.style.maxWidth = '340px';
    toast.style.border = '1px solid rgba(9, 64, 90, 0.18)';
    toast.textContent = message;

    if (fileType) {
        const badge = document.createElement('span');
        badge.textContent = fileType;
        badge.style.display = 'inline-block';
        badge.style.marginLeft = '8px';
        badge.style.padding = '4px 8px';
        badge.style.borderRadius = '999px';
        badge.style.background = fileType === 'PDF' ? '#D64545' : '#74D6B7';
        badge.style.color = fileType === 'PDF' ? '#E4F4F7' : '#09405A';
        badge.style.fontSize = '11px';
        badge.style.fontWeight = '700';
        toast.appendChild(badge);
    }

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.transition = 'opacity 0.5s ease-out';
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
};

export const exportPdf = async ({ onglet, id, date_debut, date_fin } = {}) => {
    if (!onglet || !id) {
        throw new Error('Les paramètres onglet et id sont requis pour exporter en PDF.');
    }

    const params = new URLSearchParams();
    if (date_debut) params.set('date_debut', date_debut);
    if (date_fin) params.set('date_fin', date_fin);

    const query = params.toString() ? `?${params.toString()}` : '';
    const url = `/rapport/export/pdf/${encodeURIComponent(onglet)}/${id}${query}`;
    const response = await api_service.get(url, { responseType: 'blob' });

    const disposition = response.headers['content-disposition'] || '';
    const match = disposition.match(/filename="?([^"]+)"?/);
    const filename = match ? match[1] : 'rapport.xlsx';

    const objectUrl = window.URL.createObjectURL(new Blob([response.data]));
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(objectUrl);

    showExportSuccess('Rapport généré avec succès', 'PDF');
    return response;
};

export const exportExcel = async ({ onglet, id, date_debut, date_fin } = {}) => {
    if (!onglet || !id) {
        throw new Error('Les paramètres onglet et id sont requis pour exporter en Excel.');
    }

    const params = new URLSearchParams();
    if (date_debut) params.set('date_debut', date_debut);
    if (date_fin) params.set('date_fin', date_fin);

    const query = params.toString() ? `?${params.toString()}` : '';
    const url = `/rapport/export/excel/${encodeURIComponent(onglet)}/${id}${query}`;
    const response = await api_service.get(url, { responseType: 'blob' });

    const disposition = response.headers['content-disposition'] || '';
    const match = disposition.match(/filename="?([^"]+)"?/);
    const filename = match ? match[1] : 'rapport.xlsx';

    const objectUrl = window.URL.createObjectURL(new Blob([response.data]));
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(objectUrl);

    showExportSuccess('Rapport généré avec succès', 'Excel');
    return response;
};

export const formatFreq = (khz) => {
    const n = Number(khz);
    if (!n) return "—";
    return `${(n / 1_000_000).toFixed(1)} GHz`;
}

export const Badge = ({ gagnant, labels }) => {
    if (gagnant === "indetermine") {
        return (
            <span className="text-[11px] px-2 py-0.5 rounded-lg bg-[var(--sfi-surface-2)] text-[var(--sfi-slate)] border border-[var(--sfi-line)]">
                Indéterminé
            </span>
        );
    }
    if (gagnant === "egal") {
        return (
            <span className="text-[11px] px-2 py-0.5 rounded-lg bg-[var(--sfi-surface-2)] text-[var(--sfi-slate)] border border-[var(--sfi-line)]">
                Égalité
            </span>
        );
    }
    return (
        <span className="text-[11px] px-2 py-0.5 rounded-lg bg-[var(--sfi-success-bg)] text-[var(--sfi-success-ink)] border border-[var(--sfi-success)]">
            {gagnant === "a" ? labels.a : labels.b} en tête
        </span>
    );
}

export const Bloc = ({ titre, gagnant, labels, ligneA, ligneB, ecart }) => {
    return (
        <div className="rounded-xl border border-[var(--sfi-line)] p-4 bg-[var(--sfi-surface-2)] space-y-3">
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs uppercase tracking-wider text-[var(--sfi-slate)] font-semibold">{titre}</span>
                <Badge gagnant={gagnant} labels={labels} />
            </div>
            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-0.5 min-w-0">
                    <div className="text-[11px] text-[var(--sfi-placeholder)] truncate">{labels.a}</div>
                    {ligneA.map((l, i) => (
                        <div key={i} className="text-sm text-[var(--sfi-navy)] break-words">{l}</div>
                    ))}
                </div>
                <div className="space-y-0.5 min-w-0">
                    <div className="text-[11px] text-[var(--sfi-placeholder)] truncate">{labels.b}</div>
                    {ligneB.map((l, i) => (
                        <div key={i} className="text-sm text-[var(--sfi-navy)] break-words">{l}</div>
                    ))}
                </div>
            </div>
            {ecart != null && <div className="text-[11px] text-[var(--sfi-placeholder)]">Écart : {ecart}</div>}
        </div>
    );
}

export const colorMap = {
    cyan: { icon: 'bg-[var(--sfi-info-bg)] text-[var(--sfi-teal-700)]', border: 'hover:border-[var(--sfi-teal-500)]', val: 'text-[var(--sfi-teal-700)]' },
    purple: { icon: 'bg-[var(--sfi-info-bg)] text-[var(--sfi-teal-700)]', border: 'hover:border-[var(--sfi-teal-500)]', val: 'text-[var(--sfi-teal-700)]' },
    amber: { icon: 'bg-[var(--sfi-warning-bg)] text-[var(--sfi-warning-ink)]', border: 'hover:border-[var(--sfi-warning)]', val: 'text-[var(--sfi-warning-ink)]' },
    emerald: { icon: 'bg-[var(--sfi-success-bg)] text-[var(--sfi-success-ink)]', border: 'hover:border-[var(--sfi-success)]', val: 'text-[var(--sfi-success-ink)]' },
    blue: { icon: 'bg-[var(--sfi-info-bg)] text-[var(--sfi-teal-700)]', border: 'hover:border-[var(--sfi-teal-500)]', val: 'text-[var(--sfi-teal-700)]' },
    pink: { icon: 'bg-[var(--sfi-critical-bg)] text-[var(--sfi-critical-ink)]', border: 'hover:border-[var(--sfi-critical)]', val: 'text-[var(--sfi-critical-ink)]' },
};

export const CarteRessource = ({ titre, children }) => {
    return (
        <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--sfi-navy)]">{titre}</h3>
            {children}
        </div>
    );
}

export const formatPct = (value) => {
    return value == null ? "—" : `${value} %`;
}

export const ligneUsageCpu = (c) => {
    if (!c || c.moyenne == null) return ["Aucune donnée relevée"];
    return [`${formatPct(c.moyenne)} (moyenne)`, `min ${formatPct(c.min)} · max ${formatPct(c.max)} · n ${c.n}`];
}

export const ligneUsageRam = (r) => {
    if (!r || r.moyenne_pct == null) return ["Aucune donnée relevée"];
    return [`${formatPct(r.moyenne_pct)} utilisés`, `${formatBytes(r.moyenne_util) || "—"} / ${formatBytes(r.total) || "—"}`];
}

export const lignePuissanceCpu = (s) => {
    return [s.cpu_model || "—", `${formatFreq(s.freq_max_proc)} · ${s.cpu_architecture || "—"}`, `score ${s.score ?? "—"}`];
}

export const lignePuissanceRam = (s) => {
    return [formatBytes(s.ram_total) || "—", `score ${s.score ?? "—"}`];
}
