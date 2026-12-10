import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import AuthBrand from "../components/AuthBrand";
import { Login } from "../fonction/userFonction";
import "../css/login.css";

function Connexion() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const login = async (e) => {
        e.preventDefault();
        if (loading) return;
        setError('');
        try {
            setLoading(true);
            await Login(email.trim(), password);
            navigate('/dashboard', { replace: true });
        } catch (err) {
            console.log(err);
            setError(err.response?.data?.error ||err.response?.data?.detail ||
                "Erreur lors de la connexion."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-shell">

                {/* ---------------- panneau de marque ---------------- */}
                <AuthBrand subtitle="Accédez à votre espace de supervision et suivez vos Chromebooks en temps réel." />

                {/* ---------------- formulaire ---------------- */}
                <section className="login-panel">
                    <div className="login-content">
                        <div className="login-head">
                            <h1>Se connecter</h1>
                        </div>

                        <form className="login-form" onSubmit={login} noValidate>
                            <div className="login-field">
                                <label htmlFor="login-email">E-mail</label>
                                <input
                                    id="login-email"
                                    name="email"
                                    type="email"
                                    inputMode="email"
                                    autoComplete="username"
                                    placeholder="adresse@email.com"
                                    value={email}
                                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                                    aria-invalid={error ? 'true' : undefined}
                                    required
                                />
                            </div>

                            <div className="login-field">
                                <label htmlFor="login-password">Mot de passe</label>
                                <div className="login-input-wrap">
                                    <input
                                        id="login-password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        placeholder="Saisissez votre mot de passe"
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
                                        Connexion en cours…
                                    </>
                                ) : (
                                    'Se connecter'
                                )}
                            </button>
                        </form>

                        <footer className="login-foot">
                            <p>Si vous n&apos;avez pas encore de compte, cliquez ici pour créer.</p>
                            <button
                                type="button"
                                className="login-register"
                                onClick={() => navigate('/register')}
                            >
                                S&apos;inscrire
                            </button>
                        </footer>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Connexion;
