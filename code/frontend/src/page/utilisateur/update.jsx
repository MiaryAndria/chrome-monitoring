import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import AdminForm, { AdminField } from "../component/AdminForm";
import { GetMe, updateUser } from "../../fonction/userFonction";
import "../../css/admin.css";

function UpdateCompte() {
    const navigate = useNavigate();
    const [me, setMe] = useState(null);
    const [nom, setNom] = useState("");
    const [email, setEmail] = useState("");
    const [nouveau, setNouveau] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordNouveau, setShowPasswordNouveau] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
    const [confirmation, setConfirmation] = useState("");
    const [pwdConfirmationUpdate, setpwdConfirmationUpdate] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const get_mon_compte = async () => {
        try {
            const data = await GetMe();
            setMe(data);
        } catch (e) {
            console.error(e);
            setError("Impossible de récupérer les informations du compte.");
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        get_mon_compte();
    }, []);

    const enregistrer = async (e) => {
        e?.preventDefault?.();
        setError("");
        try {
            setLoading(true);
            await updateUser(me?.id, nom, email, nouveau, confirmation, pwdConfirmationUpdate);
            navigate("/dashboard");
        } catch (err) {
            setError(err.response?.data?.error || err.response?.data?.detail || "Erreur lors de la mise à jour du compte.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AdminForm
            title="Mon compte"
            error={error}
            onCancel={() => navigate("/dashboard")}
            onSubmit={enregistrer}
            submitLabel="Enregistrer"
            submitting={loading}
        >
            <AdminField label="Nom utilisateur">
                <input className="ad-form-input" value={nom} onChange={(e) => setNom(e.target.value)} placeholder={me?.nom || "Nouveau nom"} />
            </AdminField>

            <AdminField label="Adresse email">
                <input className="ad-form-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={me?.email || "Nouvelle adresse"} />
            </AdminField>

            <AdminField label="Nouveau mot de passe" hint="6 caractères minimum">
                <div className="ad-pwd-wrap">
                    <input className="ad-form-input" type={showPassword ? "text" : "password"} value={nouveau} onChange={(e) => setNouveau(e.target.value)} placeholder="Laisser vide pour conserver" autoComplete="new-password" />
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
            </AdminField>

            <AdminField label="Confirmer le nouveau mot de passe">
                <div className="ad-pwd-wrap">
                    <input className="ad-form-input" type={showPasswordNouveau ? "text" : "password"} value={confirmation} onChange={(e) => setConfirmation(e.target.value)} placeholder="Répéter le nouveau mot de passe" autoComplete="new-password" />
                    <button
                        type="button"
                        className="login-eye"
                        onClick={() => setShowPasswordNouveau((prev) => !prev)}
                        aria-label={showPasswordNouveau ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                        aria-pressed={showPasswordNouveau}
                        title={showPasswordNouveau ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                        {showPasswordNouveau ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                </div>
            </AdminField>

            <AdminField label="Mot de passe actuel" hint="Requis pour confirmer la modification">
                <div className="ad-pwd-wrap">
                    <input className="ad-form-input" type={showPasswordConfirmation ? "text" : "password"} value={pwdConfirmationUpdate} onChange={(e) => setpwdConfirmationUpdate(e.target.value)} placeholder="Mot de passe actuel" autoComplete="current-password" />
                    <button
                        type="button"
                        className="login-eye"
                        onClick={() => setShowPasswordConfirmation((prev) => !prev)}
                        aria-label={showPasswordConfirmation ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                        aria-pressed={showPasswordConfirmation}
                        title={showPasswordConfirmation ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                        {showPasswordConfirmation ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                </div>
            </AdminField>

        </AdminForm>
    );
}

export default UpdateCompte;