function DateHeureFilter({
    dateDebut,
    heureDebut,
    dateFin,
    heureFin,
    setDateDebut,
    setHeureDebut,
    setDateFin,
    setHeureFin,
    onFilter,
    onReset,
}) {
    const inputClass =
        "bg-[var(--sfi-surface-2)] border border-[var(--sfi-line)] rounded-lg px-3 py-1.5 text-xs text-[var(--sfi-slate)] outline-none focus:border-[var(--sfi-teal-500)]";

    const valeurDebut = dateDebut ? `${dateDebut}T${heureDebut || '00:00'}` : '';
    const valeurFin = dateFin ? `${dateFin}T${heureFin || '23:59'}` : '';

    const changerDebut = (valeur) => {
        if (!valeur) {
            setDateDebut('');
            setHeureDebut('00:00');
            return;
        }
        const [date, heure] = valeur.split('T');
        setDateDebut(date);
        setHeureDebut(heure || '00:00');
    };

    const changerFin = (valeur) => {
        if (!valeur) {
            setDateFin('');
            setHeureFin('23:59');
            return;
        }
        const [date, heure] = valeur.split('T');
        setDateFin(date);
        setHeureFin(heure || '23:59');
    };

    return (
        <div className="flex flex-wrap items-end gap-3">
            <div className="flex flex-col gap-1">
                <span className="text-[10px] text-[var(--sfi-placeholder)]">Début (date et heure)</span>
                <input
                    type="datetime-local"
                    value={valeurDebut}
                    max={valeurFin || undefined}
                    onChange={(e) => changerDebut(e.target.value)}
                    className={inputClass}
                />
            </div>

            <div className="flex flex-col gap-1">
                <span className="text-[10px] text-[var(--sfi-placeholder)]">Fin (date et heure)</span>
                <input
                    type="datetime-local"
                    value={valeurFin}
                    min={valeurDebut || undefined}
                    onChange={(e) => changerFin(e.target.value)}
                    className={inputClass}
                />
            </div>

            <button
                onClick={onFilter}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[var(--sfi-slate)] bg-[var(--sfi-surface-2)] border border-[var(--sfi-line)] hover:bg-[var(--sfi-info-bg)] hover:text-[var(--sfi-teal-700)] hover:border-[var(--sfi-teal-500)] transition-all cursor-pointer"
            >
                Filtrer
            </button>

            <button
                onClick={onReset}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[var(--sfi-slate)] bg-transparent border border-[var(--sfi-line)] hover:bg-[var(--sfi-surface-2)] hover:text-[var(--sfi-navy)] hover:border-[var(--sfi-border)] transition-all cursor-pointer"
            >
                Réinitialiser
            </button>
        </div>
    );
}

export default DateHeureFilter;
