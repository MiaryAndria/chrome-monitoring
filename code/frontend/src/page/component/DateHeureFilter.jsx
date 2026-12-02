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
        "bg-zinc-900 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-300 outline-none focus:border-cyan-500/50";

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
                <span className="text-[10px] text-zinc-500">Début (date et heure)</span>
                <input
                    type="datetime-local"
                    value={valeurDebut}
                    max={valeurFin || undefined}
                    onChange={(e) => changerDebut(e.target.value)}
                    className={inputClass}
                />
            </div>

            <div className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Fin (date et heure)</span>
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
                className="px-4 py-1.5 rounded-lg text-xs font-semibold text-zinc-300 bg-white/5 border border-white/10 hover:bg-cyan-500/15 hover:text-cyan-400 hover:border-cyan-500/40 transition-all cursor-pointer"
            >
                Filtrer
            </button>

            <button
                onClick={onReset}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 bg-transparent border border-white/10 hover:bg-white/5 hover:text-zinc-200 hover:border-white/20 transition-all cursor-pointer"
            >
                Réinitialiser
            </button>
        </div>
    );
}

export default DateHeureFilter;
