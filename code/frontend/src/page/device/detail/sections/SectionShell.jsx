import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {ArrowLeft,ChevronLeft,ChevronRight,Download,Laptop,Loader2,} from "lucide-react";
import DateHeureFilter from "../../../component/DateHeureFilter";
import { exportExcel, exportPdf, formatDate } from "../../../../fonction/utils/util";
import { useSectionData } from "./useSectionData";

const SECTION_META = {
    cpu: { title: "Processeur" },
    ram: { title: "Mémoire RAM" },
    stockage: { title: "Stockage" },
    reseau: { title: "Réseau" },
    peripheriques: { title: "Périphériques" },
    batterie: { title: "Batterie" },
};

function SectionContent({ section, meta, device, deviceId, initialReports, children }) {
    const navigate = useNavigate();
    const [railOpen, setRailOpen] = useState(true);
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const data = useSectionData(section, deviceId, initialReports);

    const handleExport = async (format) => {
        try {
            setExporting(true);
            const exportFn = format === "pdf" ? exportPdf : exportExcel;
            await exportFn({
                onglet: section,
                id: deviceId,
                date_debut: data.appliedFrom || undefined,
                date_fin: data.appliedTo || undefined,
            });
            setExportOpen(false);
        } catch (e) {
            console.error(e);
        } finally {
            setExporting(false);
        }
    };

    const hasFilter = Boolean(data.appliedFrom || data.appliedTo);
    const hint = data.loading
        ? "Actualisation…"
        : hasFilter
            ? "Période filtrée"
            : "Toutes les données";

    return (
        <div className="device-detail dv-section-page">
            <div className="dv-section-bento">
                <header className="dv-section-head">
                    <button
                        type="button"
                        className="dv-back"
                        onClick={() => navigate(`/device/${deviceId}`)}
                        aria-label="Retour au hub"
                    >
                        <ArrowLeft size={16} />
                    </button>
                    <div className="dv-section-head-text">
                        <h1 className="dv-section-title">{meta.title}</h1>
                        <p className="dv-section-sub">
                            {device.modele || "Appareil"} · S/N{" "}
                            <span className="dv-mono">{device.serial_number || "—"}</span>
                        </p>
                    </div>
                    <div className="dv-section-date">
                        <span className="dv-section-date-label">Dernier relevé</span>
                        <strong className="dv-section-date-value">
                            {formatDate(data.latestDate) || "—"}
                        </strong>
                    </div>
                </header>

                <div className="dv-section-body">
                    <aside
                        className={
                            railOpen
                                ? "ev-rail dv-date-rail"
                                : "ev-rail dv-date-rail is-collapsed"
                        }
                    >
                        <div className="ev-rail-head">
                            <span className="ev-rail-title">Dates</span>
                            <button
                                type="button"
                                className="ev-rail-toggle"
                                onClick={() => setRailOpen((open) => !open)}
                                aria-label={railOpen ? "Replier le rail de dates" : "Déplier le rail de dates"}
                            >
                                {railOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                            </button>
                        </div>

                        {railOpen ? (
                            <div className="ev-rail-body">
                                <div className="ev-datehide">
                                    <DateHeureFilter
                                        dateDebut={data.dateDebut}
                                        heureDebut={data.heureDebut}
                                        dateFin={data.dateFin}
                                        heureFin={data.heureFin}
                                        setDateDebut={data.setDateDebut}
                                        setHeureDebut={data.setHeureDebut}
                                        setDateFin={data.setDateFin}
                                        setHeureFin={data.setHeureFin}
                                        onFilter={data.filtrer}
                                        onReset={data.reset}
                                    />
                                </div>

                                <div className="ev-actions">
                                    <button
                                        type="button"
                                        className="ev-btn ev-btn--primary"
                                        onClick={data.filtrer}
                                        disabled={data.loading}
                                    >
                                        Filtrer
                                    </button>
                                    <button
                                        type="button"
                                        className="ev-btn ev-btn--ghost"
                                        onClick={data.reset}
                                        disabled={data.loading}
                                    >
                                        Réinitialiser
                                    </button>
                                </div>

                                {data.error ? <p className="ev-error">{data.error}</p> : null}
                                <p className="dv-rail-hint">{hint}</p>

                                <div className="dv-export dv-rail-export">
                                    <button
                                        type="button"
                                        className="dv-export-btn"
                                        onClick={() => setExportOpen((open) => !open)}
                                        disabled={exporting}
                                    >
                                        <Download size={14} />
                                        {exporting ? "Export en cours…" : "Exporter données"}
                                    </button>
                                    {exportOpen ? (
                                        <div className="dv-export-panel">
                                            <button
                                                type="button"
                                                onClick={() => handleExport("pdf")}
                                                disabled={exporting}
                                            >
                                                PDF
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleExport("excel")}
                                                disabled={exporting}
                                            >
                                                Excel
                                            </button>
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        ) : null}
                    </aside>

                    <main className="dv-section-main">
                        {children({ data, device, deviceId })}
                    </main>
                </div>
            </div>
        </div>
    );
}

function SectionShell({ section, children }) {
    const navigate = useNavigate();
    const { device, deviceId, generalData, loading, generalLoading } = useOutletContext();
    const meta = SECTION_META[section] || { title: "Section" };

    if (loading || generalLoading) {
        return (
            <div className="device-detail dv-section-page">
                <div className="dv-section-loading">
                    <Loader2 size={18} className="dv-spin" />
                    Chargement de la section…
                </div>
            </div>
        );
    }

    if (!device) {
        return (
            <div className="device-detail dv-section-page">
                <div className="dv-section-loading">
                    <Laptop size={26} />
                    <p>Appareil introuvable.</p>
                    <button
                        type="button"
                        className="dv-placeholder-btn"
                        onClick={() => navigate("/liste/device")}
                    >
                        Retour à la liste
                    </button>
                </div>
            </div>
        );
    }

    return (
        <SectionContent
            key={`${section}-${deviceId}`}
            section={section}
            meta={meta}
            device={device}
            deviceId={deviceId}
            initialReports={generalData?.[section] || []}
        >
            {children}
        </SectionContent>
    );
}

export default SectionShell;
