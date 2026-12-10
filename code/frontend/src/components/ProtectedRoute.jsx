import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { GetMe } from '../fonction/userFonction';
import AIAssistantButton from './AIAssistantButton';

export default function ProtectedRoute() {
    const { pathname } = useLocation();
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
            <div className="flex min-h-screen items-center justify-center bg-[var(--sfi-bg)] text-sm text-[var(--sfi-slate)]">
                Chargement…
            </div>
        );
    }

    if (!authenticated) {
        return <Navigate to="/login" replace />;
    }

    const avecAssistant = !/^\/event\/(?!resolue)/.test(pathname);

    return (
        <>
            <Outlet />
            {avecAssistant && <AIAssistantButton />}
        </>
    );
}
