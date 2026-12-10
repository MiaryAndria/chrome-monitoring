import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import AuthBrand from "../components/AuthBrand";
import { Register } from "../fonction/userFonction";
import "../css/login.css";

function Inscription() {
    const [nom, setNom] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const register = async (e) => {
        e.preventDefault();
        if (loading) return;
        setError('');
        try {
            setLoading(true);
            await Register(nom.trim(), email.trim(), password, confirm);
            navigate('/dashboard', { replace: true, state: { welcome: true } });
        } catch (err) {
            setError(
                err.response?.data?.error ||
                err.response?.data?.detail ||
                "Impossible de créer le compte."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-shell">

                {/* ---------------- panneau de marque ---------------- */}
                <AuthBrand subtitle="Créez votre compte pour accéder à notre plateforme et superviser tous les Chromebooks de l'entreprise." />

                {/* ---------------- formulaire ---------------- */}
                <section className="login-panel login-panel--register">
                    <div className="login-content">
                        <div className="login-head">
                            <h1>S&apos;inscrire</h1>
                        </div>

                        <form className="login-form login-form--register" onSubmit={register} noValidate>
                            <div className="login-field">
                                <label htmlFor="register-nom">Nom et prénom</label>
                                <input
                                    id="register-nom"
                                    name="nom"
                                    type="text"
                                    autoComplete="name"
                                    placeholder="Saisissez votre nom complet"
                                    value={nom}
                                    onChange={(e) => { setNom(e.target.value); setError(''); }}
                                    aria-invalid={error ? 'true' : undefined}
                                    required
                                />
                            </div>

                            <div className="login-field">
                                <label htmlFor="register-email">E-mail</label>
                                <input
                                    id="register-email"
                                    name="email"
                                    type="email"
                                    inputMode="email"
                                    autoComplete="email"
                                    placeholder="adresse@email.com"
                                    value={email}
                                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                                    aria-invalid={error ? 'true' : undefined}
                                    required
                                />
                            </div>

                            <div className="login-field">
                                <label htmlFor="register-password">Mot de passe</label>
                                <div className="login-input-wrap">
                                    <input
                                        id="register-password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        placeholder="6 caractères minimum"
                                        value={password}
                                        onChange={(e) => { setPassword(e.target.value); setError(''); }}
                                        aria-invalid={error ? 'true' : undefined}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="login-eye"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                                        aria-pressed={showPassword}
                                        title={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <div className="login-field">
                                <label htmlFor="register-confirm">Confirmation</label>
                                <div className="login-input-wrap">
                                    <input
                                        id="register-confirm"
                                        name="confirm"
                                        type={showConfirm ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        placeholder="Répétez le mot de passe"
                                        value={confirm}
                                        onChange={(e) => { setConfirm(e.target.value); setError(''); }}
                                        aria-invalid={error ? 'true' : undefined}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="login-eye"
                                        onClick={() => setShowConfirm((prev) => !prev)}
                                        aria-label={showConfirm ? 'Masquer la confirmation' : 'Afficher la confirmation'}
                                        aria-pressed={showConfirm}
                                        title={showConfirm ? 'Masquer la confirmation' : 'Afficher la confirmation'}
                                    >
                                        {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div className="login-alert" role="alert">
                                    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                        <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth="1.6" />
                                        <path d="M10 5.8v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                        <circle cx="10" cy="14.1" r="1.05" fill="currentColor" />
                                    </svg>
                                    <span>{error}</span>
                                </div>
                            )}

                            <button type="submit" className="login-submit" disabled={loading}>
                                {loading ? (
                                    <>
                                        <span className="login-spinner" aria-hidden="true" />
                                        Création en cours…
                                    </>
                                ) : (
                                    'S\'inscrire'
                                )}
                            </button>
                        </form>

                        <footer className="login-foot">
                            <p>Vous avez déjà un compte ?</p>
                            <button
                                type="button"
                                className="login-register"
                                onClick={() => navigate('/login')}
                            >
                                Se connecter
                            </button>
                        </footer>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Inscription;
