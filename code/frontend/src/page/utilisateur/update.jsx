import { useEffect, useState } from 'react';
import { KeyRound, Eye, EyeOff, Save, X } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import { GetMe, updateUser } from '../../fonction/userFonction';
import '../../css/liste.css';
import '../../css/configuration.css';

function UpdateCompte() {
    const [me, setMe] = useState(null);
    const [nom, setNom] = useState('');
    const [email, setEmail] = useState('');
    const [nouveau, setNouveau] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [showNouveau, setShowNouveau] = useState(false);
    const [confirmationModif, setConfirmationModif] = useState(false);
    const [pwdConfirmationUpdate, setpwdConfirmationUpdate] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const charger = async () => {
            try {
                const data = await GetMe();
                setMe(data);
            } catch (e) {
                setError("Impossible de récupérer les informations de l'utilisateur.");
            }
        };
        charger();
    }, []);

    const UpdateUtilisateur = async () => {
        setError('');
        setSuccess('');
        try {
            setLoading(true);
            await updateUser(me?.id, nom, email, nouveau, confirmation, pwdConfirmationUpdate);
            setSuccess('Compte mis à jour avec succès.');
            setNom('');
            setEmail('');
            setNouveau('');
            setConfirmation('');
            setpwdConfirmationUpdate('');
        } catch (e) {
            setError(e.response?.data?.error || e.response?.data?.detail || 'Erreur lors de la mise à jour du compte.');
        } finally {
            setLoading(false);
            setConfirmationModif(false);
        }
    }

    const modifier = () => {
        setError('');
        setSuccess('');
        setConfirmationModif(true);
    }

    const annuler = () => {
        setConfirmationModif(false);
        setpwdConfirmationUpdate('');
    }

    return (
        <PageLayout
            title="Mon compte"
            subtitle="Mettre à jour vos informations et votre mot de passe"
            titleIcon={KeyRound}
        >
            <div className="config-form-container">
                <div className="config-form">
                    <div className="config-form-title">
                        <div className="config-form-title-icon">
                            <KeyRound className="w-5 h-5" />
                        </div>
                        Informations du compte
                    </div>

                    <div className="config-form-group">
                        <label className="config-form-label">Nom utilisateur</label>
                        <input
                            type="text"
                            className="config-form-input"
                            value={nom}
                            onChange={(e) => setNom(e.target.value)}
                            placeholder={me?.nom || 'Entrer un nouveau nom utilisateur'}
                        />
                    </div>

                    <div className="config-form-group">
                        <label className="config-form-label">Adresse email</label>
                        <input
                            type="text"
                            className="config-form-input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={me?.email || 'Entrer une nouvelle adresse email'}
                        />
                    </div>

                    <div className="config-form-group">
                        <label className="config-form-label">Nouveau mot de passe</label>
                        <div className="relative">
                            <input
                                type={showNouveau ? 'text' : 'password'}
                                className="config-form-input w-full pr-10"
                                value={nouveau}
                                onChange={(e) => setNouveau(e.target.value)}
                                placeholder="Saisissez un nouveau mot de passe (6 caractères min.)"
                                autoComplete="new-password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowNouveau((v) => !v)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-cyan-400 cursor-pointer"
                                aria-label={showNouveau ? 'Masquer' : 'Afficher'}
                            >
                                {showNouveau ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <div className="config-form-group">
                        <label className="config-form-label">Confirmer le nouveau mot de passe</label>
                        <input
                            type="password"
                            className="config-form-input"
                            value={confirmation}
                            onChange={(e) => setConfirmation(e.target.value)}
                            placeholder="Confirmer votre nouveau mot de passe"
                            autoComplete="new-password"
                        />
                    </div>

                    {error && (
                        <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 p-2.5 rounded-lg">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-lg">
                            {success}
                        </div>
                    )}

                    {confirmationModif ? (
                        <>
                            <div className="config-form-group">
                                <label className="config-form-label">Mot de passe actuel (confirmation)</label>
                                <input
                                    type="password"
                                    className="config-form-input"
                                    value={pwdConfirmationUpdate}
                                    onChange={(e) => setpwdConfirmationUpdate(e.target.value)}
                                    placeholder="Inscrivez votre mot de passe actuel pour confirmer"
                                    autoComplete="current-password"
                                />
                            </div>

                            <div className="config-form-actions">
                                <button onClick={UpdateUtilisateur} className="config-btn config-btn-primary" disabled={loading}>
                                    <Save className="w-4 h-4" /> {loading ? 'Enregistrement…' : 'Confirmer modification'}
                                </button>
                                <button onClick={annuler} className="config-btn config-btn-ghost" disabled={loading}>
                                    <X className="w-4 h-4" /> Annuler
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="config-form-actions">
                            <button onClick={modifier} className="config-btn config-btn-primary">
                                <Save className="w-4 h-4" /> Modifier
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </PageLayout>
    );
}

export default UpdateCompte;
