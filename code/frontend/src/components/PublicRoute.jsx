import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { GetMe } from '../fonction/userFonction';

export default function PublicRoute() {
    const [checking, setChecking] = useState(true);
    const [authenticated, setAuthenticated] = useState(false);

    useEffect(() => {
        let actif = true;

        const verifier = async () => {
            try {
                await GetMe();
                if (actif) setAuthenticated(true);
            } catch {
                if (actif) setAuthenticated(false);
            } finally {
                if (actif) setChecking(false);
            }
        };

        verifier();

        return () => {
            actif = false;
        };
    }, []);

    if (checking) {
        return (
            <div className="flex min-h-screen items-center justify-center gap-2.5 bg-[var(--sfi-bg)] text-sm text-[var(--sfi-slate)]">
                <span className="login-spinner" aria-hidden="true" />
                Chargement…
            </div>
        );
    }

    if (authenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}
