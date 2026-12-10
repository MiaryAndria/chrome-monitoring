import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router-dom";
import { getDeviceDetail, getDetailGeneral } from "../../fonction/deviceFonction";
import "../../css/device.css";

function DetailData({ id }) {
    const [device, setDevice] = useState(null);
    const [generalData, setGeneralData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generalLoading, setGeneralLoading] = useState(true);
    const [error, setError] = useState(null);

    const chargerDevice = async () => {
        try {
            const data = await getDeviceDetail(id);
            setDevice(data);
        } catch (e) {
            setError(e);
        } finally {
            setLoading(false);
        }
    };

    const chargerGeneral = async () => {
        try {
            const data = await getDetailGeneral(id);
            setGeneralData(data);
        } catch (e) {
            console.error(e);
        } finally {
            setGeneralLoading(false);
        }
    };

    useEffect(() => {
        chargerDevice();
        chargerGeneral();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    return (
        <Outlet
            context={{
                device,
                generalData,
                loading,
                generalLoading,
                error,
                deviceId: Number(id),
            }}
        />
    );
}

function DetailDevice() {
    const { id } = useParams();
    return <DetailData key={id} id={id} />;
}

export default DetailDevice;
