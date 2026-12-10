import { useState } from "react";
import {
    detailBatterie,
    detailPeripheriques,
    detailReseau,
    filterByDeviceIdAndDateTime,
    getDetailCpu,
    getDetailRam,
    getDetailStockage,
    getIdByName,
} from "../../../../fonction/deviceFonction";

const TYPE_RAPPORT_NAME = {
    cpu: "CPU_STATUS",
    ram: "MEMORY_STATUS",
    stockage: "STORAGE_STATUS",
    batterie: "BATTERY_STATUS",
    reseau: "NETWORK_STATUS",
    peripheriques: "PERIPHERALS_REPORT",
};

const FETCHERS = {
    cpu: getDetailCpu,
    ram: getDetailRam,
    stockage: getDetailStockage,
    batterie: detailBatterie,
    reseau: detailReseau,
    peripheriques: detailPeripheriques,
};

const reportTime = (report) => (
    report?.donnees?.reportTime
    || report?.report_time
    || report?.date
    || null
);

export const latestReportDate = (reports) => {
    if (!Array.isArray(reports) || reports.length === 0) return null;
    let latest = null;
    let latestTime = -Infinity;
    for (const report of reports) {
        const value = reportTime(report);
        if (!value) continue;
        const time = new Date(value).getTime();
        if (!Number.isNaN(time) && time > latestTime) {
            latestTime = time;
            latest = value;
        }
    }
    return latest;
};

export function useSectionData(section, deviceId, initialReports = []) {
    const [reports, setReports] = useState(
        Array.isArray(initialReports) ? initialReports : []
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [dateDebut, setDateDebut] = useState("");
    const [heureDebut, setHeureDebut] = useState("00:00");
    const [dateFin, setDateFin] = useState("");
    const [heureFin, setHeureFin] = useState("23:59");

    const [appliedFrom, setAppliedFrom] = useState("");
    const [appliedTo, setAppliedTo] = useState("");

    const reset = async () => {
        setDateDebut("");
        setHeureDebut("00:00");
        setDateFin("");
        setHeureFin("23:59");
        setAppliedFrom("");
        setAppliedTo("");
        setError("");
        setLoading(true);
        try {
            const res = await FETCHERS[section]?.(deviceId);
            setReports(Array.isArray(res) ? res : (initialReports || []));
        } catch (e) {
            console.error(e);
            setReports(Array.isArray(initialReports) ? initialReports : []);
        } finally {
            setLoading(false);
        }
    };

    const filtrer = async () => {
        if (!dateDebut && !dateFin) {
            await reset();
            return;
        }

        setLoading(true);
        setError("");
        try {
            const idType = await getIdByName(TYPE_RAPPORT_NAME[section]);
            if (!idType) {
                setError("Type de rapport introuvable.");
                return;
            }

            const datetimeFrom = dateDebut
                ? `${dateDebut}T${heureDebut || "00:00"}:00`
                : undefined;
            const datetimeTo = dateFin
                ? `${dateFin}T${heureFin || "23:59"}:59`
                : undefined;

            const res = await filterByDeviceIdAndDateTime(
                deviceId,
                idType,
                datetimeFrom,
                datetimeTo
            );

            setAppliedFrom(datetimeFrom || "");
            setAppliedTo(datetimeTo || "");
            setReports(Array.isArray(res) ? res : (res?.items || []));
        } catch (e) {
            console.error(e);
            setError(
                e?.response?.data?.error
                || e?.response?.data?.detail
                || "Le filtrage a échoué."
            );
        } finally {
            setLoading(false);
        }
    };

    return {
        reports,
        loading,
        error,
        dateDebut,
        heureDebut,
        dateFin,
        heureFin,
        setDateDebut,
        setHeureDebut,
        setDateFin,
        setHeureFin,
        appliedFrom,
        appliedTo,
        latestDate: latestReportDate(reports),
        filtrer,
        reset,
    };
}
