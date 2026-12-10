import {
    Calendar, Monitor, User,
    Zap, Layers
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDateTime } from "../../fonction/utils/util";
import { eventTypeStyle, withAlpha } from "../../styles/palette";

const CAUSE_LABELS = {
    "ARRET_ANORMAL": {
        label: "Arrêt anormal",
        desc: "Coupure courant / extinction forcée / plantage entre 2 sessions",
    },
    "EN_SESSION": {
        label: "En session",
        desc: "Crash survenu pendant qu'un utilisateur était connecté",
    },
};

function EventCard({ ev, resolu = false }) {
    const navigate = useNavigate();
    const { fill, ink } = eventTypeStyle(ev.type_evenement);
    const causeInfo = CAUSE_LABELS[ev.cause_class] || null;
    const shortType = (ev.type_evenement || "INCONNU").replace("CRASH_TYPE_", "").replace(/_/g, " ");

    return (
        <div
            className="device-card group"
            style={{
                borderColor: withAlpha(fill, 0.35),
                background: withAlpha(fill, 0.06),
                "--card-glow": `radial-gradient(circle at top right, ${withAlpha(fill, 0.1)}, transparent 70%)`,
                "--card-border-hover": withAlpha(fill, 0.5),
                "--card-shadow": withAlpha(fill, 0.2)
            }}
        >
            <div className="relative z-10">
                <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                        <div
                            className="w-2 h-2 rounded-full flex-shrink-0 mt-1"
                            style={{ background: fill, boxShadow: `0 0 6px ${withAlpha(fill, 0.55)}` }}
                        />
                        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: ink }}>
                            {shortType}
                        </span>
                    </div>
                    <span className="text-[10px] text-[var(--sfi-placeholder)] whitespace-nowrap flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDateTime(ev.date_evenement)}
                    </span>
                </div>

                {causeInfo && (
                    <span
                        className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border mb-3"
                        style={{
                            background: withAlpha(fill, 0.14),
                            color: ink,
                            borderColor: withAlpha(fill, 0.35)
                        }}
                    >
                        {causeInfo.label}
                    </span>
                )}

                {ev.last_user && (
                    <p className="text-xs text-[var(--sfi-slate)] flex items-center gap-1.5 mb-2 truncate">
                        <User className="w-3 h-3 text-[var(--sfi-placeholder)] flex-shrink-0" />
                        {ev.last_user}
                    </p>
                )}

                <p className="text-xs font-medium text-[var(--sfi-slate)] flex items-center gap-1.5 truncate">
                    <Monitor className="w-3 h-3 text-[var(--sfi-placeholder)] flex-shrink-0" />
                    {ev.modele || ev.device_id || "—"}
                </p>
                {ev.serial_number && (
                    <p className="text-[10px] font-mono text-[var(--sfi-placeholder)] mt-0.5 pl-4">
                        {ev.serial_number}
                    </p>
                )}

                {ev.filiale && (
                    <p className="text-[10px] text-[var(--sfi-placeholder)] mt-1 flex items-center gap-1 pl-0.5">
                        <Layers className="w-3 h-3" />
                        {ev.filiale.replace(/^\//, "")}
                    </p>
                )}

                {ev.cause_hint && (
                    <div className="mt-3 bg-[var(--sfi-surface-2)] rounded-lg p-3 border border-[var(--sfi-line)]">
                        <p className="text-[10px] text-[var(--sfi-placeholder)] uppercase font-semibold mb-1 flex items-center gap-1">
                            <Zap className="w-3 h-3" /> Analyse
                        </p>
                        <p className="text-[11px] text-[var(--sfi-slate)] leading-relaxed">{ev.cause_hint}</p>
                    </div>
                )}
            </div>

            <button
                onClick={() => navigate(resolu ? `/event/resolue/${ev.id}` : `/event/${ev.id}`)}
                className="w-full px-4 py-2 mt-3 border-t border-[var(--sfi-line)] text-[10px] text-[var(--sfi-slate)] hover:text-[var(--sfi-teal-700)] hover:bg-[var(--sfi-info-bg)] transition-colors flex items-center justify-center gap-1 cursor-pointer rounded-b-xl"
            >
                Voir diagnostic
                <span>→</span>
            </button>
        </div>
    );
}
export default EventCard
