import { useState } from 'react';
import { Download, Wifi } from 'lucide-react';
import { extractNetworkSummary } from '../../../fonction/deviceFonction';
import { formatDate, exportPdf, exportExcel } from '../../../fonction/utils/util';
import ExportModal from '../../../components/ExportModal';
import NoData from './NoData';

function NetworkTab({ reports, deviceId, datetimeFrom, datetimeTo }) {
    const [modal, setModal] = useState(false);
    const [division, setDivision] = useState(15);
    const handleExport = async (format) => {
        try {
            const exportFn = format === 'pdf' ? exportPdf : exportExcel;
            await exportFn({
                onglet: 'reseau',
                id: deviceId,
                date_debut: datetimeFrom || undefined,
                date_fin: datetimeTo || undefined,
            });
        } catch (e) {
            console.error(e);
        }
    };
    const entries = extractNetworkSummary(reports);
    if (!entries) return <NoData title="Réseau" />;

    return (
        <div className="mt-4 space-y-5">
        <div>
            <p>Affichage des {division} premiers reseaux sur {entries.length} trié par ordre la plus recentes  </p>
        </div>
            <div className="flex justify-end">
                <select
                    value={division}
                    onChange={(e) => setDivision(Number(e.target.value))}
                    className="bg-zinc-800 text-zinc-200 text-xs border border-white/10 rounded-lg px-3 py-2 outline-none"
                >
                    <option value={15}>15 premiers</option>
                    <option value={50}>50 premiers</option>
                </select>
            </div>
            <div className="telemetry-panel">
                <div className="flex items-center gap-2 mb-4">
                    <Wifi className="w-4 h-4 text-blue-400" />
                    <span className="text-sm font-semibold text-zinc-200">Rapports réseau</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {entries.slice(0,division).map((entry, i) => {
                        const { time, ...fields } = entry;
                        return (
                            <div key={i} className="p-3 rounded-xl bg-zinc-800/40 border border-white/5 h-full">
                                <div className="text-[10px] text-zinc-500 mb-2 font-mono">
                                    {formatDate(time) || '—'}
                                </div>
                                <div className="grid grid-cols-1 gap-2">
                                    {Object.entries(fields).map(([key, value]) => (
                                        <div key={key} className="flex flex-col gap-0.5">
                                            <span className="text-[10px] text-zinc-500">{key}</span>
                                            <span className="text-xs text-zinc-200 font-mono break-all">
                                                {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <button className="device-detail-btn" onClick={() => setModal(v => !v)}><Download className="w-4 h-4" /> Exporter</button>

            <ExportModal
                open={modal}
                onClose={() => setModal(false)}
                onExportPdf={() => handleExport('pdf')}
                onExportExcel={() => handleExport('excel')}
            />
        </div>
    );
}

export default NetworkTab;