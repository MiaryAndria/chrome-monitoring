import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import DeviceSelector from "./DeviceSelector";
import ComparaisonView from "./ComparaisonView";
import SelectClair from "../component/SelectClair";
import {effectuerComparaisonSimple,listeDeviceVersion,toOptions} from "../../fonction/comparaisonFonction";
import "../../css/events.css";
import "../../css/admin.css";
import "../../css/comparaison.css";

function ComparaisonSingle() {
    const navigate = useNavigate();

    const [selection, setSelection] = useState([]);
    const [versions, setVersions] = useState([]);
    const [versionA, setVersionA] = useState("");
    const [versionB, setVersionB] = useState("");
    const [resultat, setResultat] = useState(null);
    const [comparaisonId, setComparaisonId] = useState(null);
    const [labels, setLabels] = useState({ a: "A", b: "B" });
    const [erreur, setErreur] = useState("");
    const [railOuvert, setRailOuvert] = useState(true);
    const [chargement, setChargement] = useState(false);

    const device = selection[0] || null;
    const deviceId = device?.id;
    const options = toOptions(versions);
    const pret = Boolean(device && versionA && versionB && versionA !== versionB && options.length >= 2);

    // Remet l'écran à zéro avant de charger
    const reinitialiserVersions = () => {
        setVersions([]);
        setVersionA("");
        setVersionB("");
        setResultat(null);
        setComparaisonId(null);
        setErreur("");
    };

    // Choisit les deux dernières versions par défaut (A = la plus récente de la liste)
    const choisirVersionsParDefaut = (opts) => {
        if (opts.length > 0) setVersionA(opts[opts.length - 1].value);
        if (opts.length > 1) setVersionB(opts[opts.length - 2].value);
    };

    const chargerVersions = async () => {
        reinitialiserVersions();
        if (!deviceId) return;

        try {
            const data = await listeDeviceVersion(deviceId);
            const liste = data || [];
            setVersions(liste);
            choisirVersionsParDefaut(toOptions(liste));
        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        chargerVersions();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [deviceId]);

    const comparer = async () => {
        if (!pret) return;
        setErreur("");
        try {
            setChargement(true);
            const res = await effectuerComparaisonSimple(device.id, versionA, versionB);
            const payload = res?.resultat ?? null;
            setResultat(payload);
            if (!payload) setErreur("La comparaison n'a renvoyé aucun résultat.");
            setComparaisonId(res?.id_comparaison || null);
            setLabels({
                a: `${device.serial_number} · ${versionA}`,
                b: `${device.serial_number} · ${versionB}`,
            });
        } catch (e) {
            setErreur(
                e?.response?.data?.error
                || e?.response?.data?.detail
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
                    <h1>Comparaison simple</h1>
                    <p>Un appareil, deux versions de ChromeOS</p>
                </div>
            </header>

            <DeviceSelector
                maxSelection={1}
                selection={selection}
                onSelectionChange={setSelection}
            />

            {device ? (
                <section className={railOuvert ? "cmps-bottom" : "cmps-bottom rail-collapsed"}>
                    <div className="cmps-config">
                        <div className="cmps-config-toggle">
                            <button type="button" onClick={() => setRailOuvert((o) => !o)} aria-label="Replier la configuration">
                                {railOuvert ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                            </button>
                        </div>
                        <div className="cmps-config-head">
                            <span className="cmps-label">Appareil sélectionné</span>
                            <strong>{device.serial_number}</strong>
                            <small>{device.modele || "Modèle inconnu"}</small>
                        </div>

                        {options.length < 2 ? (
                            <p className="cmpr-sub">
                                Une seule version connue pour cet appareil : la comparaison est impossible.
                            </p>
                        ) : (
                            <div className="cmps-fields">
                                <label className="cmps-field">
                                    <span>Version A</span>
                                    <SelectClair
                                        value={versionA}
                                        options={options}
                                        onChange={setVersionA}
                                        placeholder="Choisir une version"
                                    />
                                </label>
                                <label className="cmps-field">
                                    <span>Version B</span>
                                    <SelectClair
                                        value={versionB}
                                        options={options}
                                        onChange={setVersionB}
                                        placeholder="Choisir une version"
                                    />
                                </label>
                            </div>
                        )}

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
                            Choisissez deux versions puis lancez la comparaison :
                            le résultat s’affichera ici.
                        </div>
                    )}
                </section>
            ) : null}
        </div>
    );
}

export default ComparaisonSingle;
