import { useEffect, useState } from "react";
import { Users, Check, Trash2, Archive } from "lucide-react";
import { useNavigate } from "react-router-dom";
import GenericTable from "../../components/GenericTable";
import EmptyState from "../../components/EmptyState";
import AnimatedNumber from "../../components/AnimatedNumber";
import SelectClair from "../component/SelectClair";
import usePaginatedData from "../../hooks/usePaginatedData";
import { getListeUtilisateurPage, getRoles, updateRoleUtilisateur, deleteUtilisateur } from "../../fonction/userFonction";
import "../../css/events.css";
import "../../css/admin.css";

const NF = new Intl.NumberFormat("fr-FR");

function ListeUtilisateur() {
    const navigate = useNavigate();
    const [roles, setRoles] = useState([]);
    const [choix, setChoix] = useState({});
    const [savingId, setSavingId] = useState(null);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showAll, setShowAll] = useState(false);
    const [refresh, setRefresh] = useState(0);

    const { items: users, total, totalPages, loading } = usePaginatedData(
        getListeUtilisateurPage,
        showAll ? 1 : page,
        showAll ? 10000 : pageSize,
        { refresh }
    );

    useEffect(() => {
        getRoles().then((r) => setRoles(r || [])).catch((e) => setError(e.response?.data?.error || ""));
    }, []);

    const validerRole = async (user, idRole) => {
        try {
            setSavingId(user.id);
            setError("");
            await updateRoleUtilisateur(user.id, idRole);
            setRefresh((r) => r + 1);
        } catch (e) {
            setError(e.response?.data?.error || "Modification du rôle impossible.");
        } finally {
            setSavingId(null);
        }
    };

    const supprimer = async (id) => {
        try {
            await deleteUtilisateur(id);
            setRefresh((r) => r + 1);
        } catch (e) {
            setError(e.response?.data?.error || "Suppression impossible.");
        }
    };

    const colonnes = [
        { header: "Nom", render: (u) => <strong>{u.nom || "—"}</strong> },
        { header: "E-mail", render: (u) => <span>{u.email || "—"}</span> },
        {
            header: "Rôle",
            render: (u) => {
                const valeur = choix[u.id] ?? u.id_role;
                return (
                    <div className="ev-role-cell">
                        <SelectClair
                            value={valeur}
                            onChange={(v) => setChoix({ ...choix, [u.id]: Number(v) })}
                            options={roles.map((r) => ({ value: r.id, label: r.role }))}
                        />
                        {valeur !== u.id_role ? (
                            <button
                                type="button"
                                className="ev-action"
                                style={{ height: 30 }}
                                disabled={savingId === u.id}
                                onClick={() => validerRole(u, valeur)}
                            >
                                <Check size={12} /> Valider
                            </button>
                        ) : null}
                    </div>
                );
            },
        },
        {
            header: "",
            render: (u) => (
                <div className="ad-actions">
                    <button type="button" className="ev-action ev-action--danger" onClick={() => supprimer(u.id)}>
                        <Trash2 size={12} /> Supprimer
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="ev">
            <section className="ev-band">
                <div className="ev-band-grid" style={{ gridTemplateColumns: "1fr" }}>
                    <div className="ev-band-cell ev-band-cell--center">
                        <span className="ev-band-label">Nombre total d’utilisateurs</span>
                        <span className="ev-band-value"><AnimatedNumber value={total || 0} /></span>
                    </div>
                </div>
            </section>

            <div className="ev-surface">
                <div className="ev-main">
                    <div className="ev-toolbar">
                        <span className="ev-label">{NF.format(total || 0)} UTILISATEUR(S)</span>
                        <div className="ev-toolbar-right">
                            <button type="button" className="ev-pill" onClick={() => navigate("/liste/utilisateur/archive")}>
                                <Archive size={13} /> Archivés
                            </button>
                            <label className="ev-pagesize">
                                Par page
                                <div className="ev-pagesize-dd">
                                    <SelectClair
                                        value={showAll ? "all" : pageSize}
                                        options={[{ value: 5, label: "5" }, { value: 10, label: "10" }, { value: "all", label: "Tout" }]}
                                        onChange={(v) => {
                                            if (v === "all") setShowAll(true);
                                            else { setShowAll(false); setPageSize(Number(v)); }
                                            setPage(1);
                                        }}
                                    />
                                </div>
                            </label>
                        </div>
                    </div>

                    {error ? <p className="ev-error">{error}</p> : null}

                    {!loading && users.length === 0 ? (
                        <EmptyState icon={Users} title="Aucun utilisateur" subtitle="Aucun compte n’est enregistré." />
                    ) : (
                        <GenericTable columns={colonnes} data={users} />
                    )}

                    <div className="ev-foot">
                        <button type="button" className="ev-pill" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Précédent</button>
                        <span>{page} / {totalPages || 1}</span>
                        <button type="button" className="ev-pill" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Suivant</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ListeUtilisateur;
