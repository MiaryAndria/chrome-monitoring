import { useEffect, useState } from 'react';
import { getDureeVieEvenement } from '../../fonction/eventFonction';
import { formatDateTime, formatDuration } from '../../fonction/utils/util';

function EvenementDureeVie({ eventId }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);

    const charger = async (estAnnule) => {
        setLoading(true);
        try {
            const resultat = await getDureeVieEvenement(eventId);
            if (!estAnnule()) setData(resultat);
        } catch (e) {
            console.error(e);
        } finally {
            if (!estAnnule()) setLoading(false);
        }
    };

    useEffect(() => {
        if (!eventId) return;
        let annule = false;
        const estAnnule = () => annule;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        charger(estAnnule);

        return () => {
            annule = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [eventId]);

    if (loading) {
        return (
            <div className="dg-duree">
                <div className="dg-duree-card dg-duree-card--loading">Chargement de la durée de vie…</div>
            </div>
        );
    }

    if (!data) {
        return <p className="dg-duree-hint">Durée de vie indisponible.</p>;
    }

    const batterie = data.details?.batterie;
    const minutes = data.duree_vie;

    const autonomie = minutes !== null && minutes !== undefined
        ? `${Math.floor(minutes / 60)} h ${Math.round(minutes % 60)} min`
        : (batterie?.etat === 'Charging' ? 'En charge' : 'Non estimable');

    const etat = batterie?.etat === 'Charging'
        ? 'En charge'
        : batterie?.etat === 'Discharging' ? 'Sur batterie' : 'Inconnu';

    return (
        <div className="dg-duree">
            <div className="dg-duree-card">
                <span className="dg-duree-label">Autonomie estimée</span>
                <strong className="dg-duree-value">{autonomie}</strong>
                {batterie && (
                    <p className="dg-duree-sub">
                        {etat} · {batterie.charge_rate ?? '—'} % · {batterie.cycle_count ?? '—'} cycle(s)
                    </p>
                )}
            </div>
            <div className="dg-duree-card">
                <span className="dg-duree-label">Dernier événement</span>
                <strong className="dg-duree-value">{formatDuration(data.details?.secondes_depuis_dernier_evenement)}</strong>
                <p className="dg-duree-sub dg-duree-date">
                    {formatDateTime(data.details?.dernier_evenement)}
                </p>
            </div>
        </div>
    );
}

export default EvenementDureeVie;
