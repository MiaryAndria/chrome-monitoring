import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { GetMe } from '../fonction/userFonction';

export const ID_ROLE_ADMIN = 1;

export default function AdminRoute() {
    const [checking, setChecking] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        let actif = true;

        const verifier = async () => {
            try {
                const u = await GetMe();
                if (actif) setIsAdmin(u?.id_role === ID_ROLE_ADMIN);
            } catch (e) {
                if (actif) setIsAdmin(false);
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
            <div className="flex min-h-screen items-center justify-center bg-[var(--sfi-bg)] text-sm text-[var(--sfi-slate)]">
                Chargement…
            </div>
        );
    }

    if (!isAdmin) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}
