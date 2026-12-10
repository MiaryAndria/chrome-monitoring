import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import DeviceSelector from "./DeviceSelector";
import ComparaisonView from "./ComparaisonView";
import SelectClair from "../component/SelectClair";
import {effectuerDoubleComparaison,listeDeviceVersion,toOptions,} from "../../fonction/comparaisonFonction";
import "../../css/events.css";
import "../../css/admin.css";
import "../../css/comparaison.css";

function ComparaisonDouble() {
    const navigate = useNavigate();

    const [selection, setSelection] = useState([]);
    const [versionsParDevice, setVersionsParDevice] = useState({});
    const [versionA, setVersionA] = useState("");
    const [versionB, setVersionB] = useState("");
    const [resultat, setResultat] = useState(null);
    const [railOuvert, setRailOuvert] = useState(true);
    const [comparaisonId, setComparaisonId] = useState(null);
    const [labels, setLabels] = useState({ a: "A", b: "B" });
    const [erreur, setErreur] = useState("");
    const [chargement, setChargement] = useState(false);

    const deviceA = selection[0] || null;
    const deviceB = selection[1] || null;
    const idsKey = selection.map((device) => device.id).join(",");

    const optionsA = toOptions(versionsParDevice[deviceA?.id]);
    const optionsB = toOptions(versionsParDevice[deviceB?.id]);
    const valeurA = versionA || (optionsA.length ? optionsA[optionsA.length - 1].value : "");
    const valeurB = versionB || (optionsB.length ? optionsB[optionsB.length - 1].value : "");
    const pret = Boolean(deviceA && deviceB && valeurA && valeurB);

    const reinitialiserComparaison = () => {
        setVersionA("");
        setVersionB("");
        setResultat(null);
        setComparaisonId(null);
        setErreur("");
    };

    // Charge les versions d'un seul appareil (liste vide si la requête échoue)
    const chargerVersionsDevice = async (device) => {
        try {
            const data = await listeDeviceVersion(device.id);
            return data || [];
        } catch (e) {
            console.log(e);
            return [];
        }
    };

    // Charge les versions des appareils sélectionnés qui ne sont pas encore connus
    const chargerVersionsManquantes = async () => {
        const ajout = {};
        for (const device of selection) {
            if (versionsParDevice[device.id]) continue;
            ajout[device.id] = await chargerVersionsDevice(device);
        }
        return { ...versionsParDevice, ...ajout };
    };

    // Dernière version de la liste (ou "" si la liste est vide)
    const derniereVersion = (liste) => {
        const opts = toOptions(liste);
        if (opts.length === 0) return "";
        return opts[opts.length - 1].value;
    };

    const chargerVersions = async () => {
        reinitialiserComparaison();
        if (!selection.length) return;

        const versions = await chargerVersionsManquantes();
        setVersionsParDevice(versions);

        setVersionA(derniereVersion(versions[deviceA?.id]));
        setVersionB(derniereVersion(versions[deviceB?.id]));
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        chargerVersions();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [idsKey]);

    const comparer = async () => {
        if (!pret) return;
        setErreur("");
        try {
            setChargement(true);
            const res = await effectuerDoubleComparaison(deviceA.id, valeurA, deviceB.id, valeurB);
            const payload = res?.resultat ?? null;
            setResultat(payload);
            if (!payload) setErreur("La comparaison n'a renvoyé aucun résultat.");
            setComparaisonId(res?.id_comparaison || null);
            setLabels({
                a: `${deviceA.serial_number} · ${valeurA}`,
                b: `${deviceB.serial_number} · ${valeurB}`,
            });
        } catch (e) {
            setErreur(e?.response?.data?.error || e?.response?.data?.detail
                || "Erreur lors de la comparaison."
            );
        } finally {
            setChargement(false);
        }
    };

    return (
        <div className="ev ad-list cmps-page">
            <header className="cmp-topbar">
                <button type="button" className="cmp-back" onClick={() => navigate("/comparaison/liste")}>
                    <ArrowLeft size={14} /> Retour
                </button>
                <div className="cmp-topbar-title">
                    <h1>Comparaison double</h1>
                    <p>Deux appareils, une version chacun</p>
                </div>
            </header>

            <DeviceSelector
                maxSelection={2}
                selection={selection}
                onSelectionChange={setSelection}
            />

            {deviceA || deviceB ? (
                <section className={railOuvert ? "cmps-bottom" : "cmps-bottom rail-collapsed"}>
                    <div className="cmps-config">
                        <div className="cmps-config-toggle">
                            <button type="button" onClick={() => setRailOuvert((o) => !o)} aria-label="Replier la configuration">
                                {railOuvert ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                            </button>
                        </div>
                        <div className="cmps-devices">
                            <div className="cmps-device">
                                <div className="cmps-config-head">
                                    <span className="cmps-label">Appareil A</span>
                                    <strong>{deviceA?.serial_number || "—"}</strong>
                                    <small>{deviceA?.modele || "Aucun appareil sélectionné"}</small>
                                </div>
                                {deviceA && optionsA.length ? (
                                    <label className="cmps-field">
                                        <span>Version A</span>
                                        <SelectClair
                                            value={valeurA}
                                            options={optionsA}
                                            onChange={setVersionA}
                                            placeholder="Choisir une version"
                                        />
                                    </label>
                                ) : (
                                    <p className="cmpr-sub">
                                        {deviceA ? "Aucune version connue pour cet appareil." : "Sélectionnez un premier appareil."}
                                    </p>
                                )}
                            </div>

                            <div className="cmps-device">
                                <div className="cmps-config-head">
                                    <span className="cmps-label">Appareil B</span>
                                    <strong>{deviceB?.serial_number || "—"}</strong>
                                    <small>{deviceB?.modele || "Aucun appareil sélectionné"}</small>
                                </div>
                                {deviceB && optionsB.length ? (
                                    <label className="cmps-field">
                                        <span>Version B</span>
                                        <SelectClair
                                            value={valeurB}
                                            options={optionsB}
                                            onChange={setVersionB}
                                            placeholder="Choisir une version"
                                        />
                                    </label>
                                ) : (
                                    <p className="cmpr-sub">
                                        {deviceB ? "Aucune version connue pour cet appareil." : "Sélectionnez un second appareil."}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="cmps-actions">
                            <button
                                type="button"
                                className="ev-btn ev-btn--primary"
                                onClick={comparer}
                                disabled={!pret || chargement}
                            >
                                {chargement ? "Comparaison…" : "Comparer"}
                            </button>
                        </div>

                        {erreur ? <p className="ev-error">{erreur}</p> : null}
                    </div>

                    {resultat ? (
                        <ComparaisonView
                            resultat={resultat}
                            labels={labels}
                            comparaisonId={comparaisonId}
                        />
                    ) : (
                        <div className="cmps-result-empty">
                            Sélectionnez deux appareils et leurs versions, puis lancez la comparaison.
                        </div>
                    )}
                </section>
            ) : null}
        </div>
    );
}

export default ComparaisonDouble;
