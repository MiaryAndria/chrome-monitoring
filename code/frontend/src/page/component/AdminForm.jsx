export function AdminField({ label, hint, children }) {
    return (
        <div className="ad-form-row">
            <span className="ad-form-label">{label}</span>
            <div className="ad-form-control">
                {children}
                {hint ? <p className="ad-form-hint">{hint}</p> : null}
            </div>
        </div>
    );
}

function AdminForm({
    title,
    children,
    error,
    success,
    onCancel,
    onSubmit,
    submitLabel = "Mettre à jour",
    submitting = false,
}) {
    return (
        <div className="ad-form-page">
            <div className="ad-form-card">
                <h1 className="ad-form-title">{title}</h1>

                <div className="ad-form-fields">
                    {children}
                </div>

                {error ? <p className="ad-form-error">{error}</p> : null}
                {success ? <p className="ad-form-success">{success}</p> : null}

                <div className="ad-form-actions">
                    <button
                        type="button"
                        className="ev-btn ev-btn--ghost ad-form-btn"
                        onClick={onCancel}
                        disabled={submitting}
                    >
                        Annuler
                    </button>
                    <button
                        type="button"
                        className="ev-btn ev-btn--primary ad-form-btn"
                        onClick={onSubmit}
                        disabled={submitting}
                    >
                        {submitting ? "Enregistrement…" : submitLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default AdminForm;
