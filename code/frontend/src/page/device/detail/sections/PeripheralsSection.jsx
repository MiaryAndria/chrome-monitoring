import { useState } from "react";
import { Plug } from "lucide-react";
import SectionShell from "./SectionShell";
import { Panel, SectionEmpty } from "./SectionUi";
import SelectClair from "../../../component/SelectClair";
import { extractPeripheralsSummary } from "../../../../fonction/deviceFonction";

function PeripheralsContent({ data }) {
    const [division, setDivision] = useState(15);
    const devices = extractPeripheralsSummary(data.reports) || [];
    const visibleDevices = devices.slice(0, division);

    if (!devices.length) {
        return (
            <SectionEmpty
                icon={Plug}
                title="Aucun périphérique détecté"
                description="Aucun rapport de périphérique USB n’a été reçu pour cet appareil."
            />
        );
    }

    return (
        <div className="dv-panels">
            <Panel
                title="Périphériques connectés"
                icon={Plug}
                meta={`${devices.length} périphérique(s)`}
                className="span-12"
            >
                <div className="dv-net-toolbar">
                    <label className="ev-pagesize">
                        Par page
                        <div className="ev-pagesize-dd">
                            <SelectClair
                                value={division}
                                options={[
                                    { value: 15, label: "15" },
                                    { value: 50, label: "50" },
                                    { value: 100, label: "100" },
                                ]}
                                onChange={(valeur) => setDivision(Number(valeur))}
                            />
                        </div>
                    </label>
                </div>

                <div className="dv-periph-grid">
                    {visibleDevices.map((peripheral, index) => (
                        <article className="dv-periph-card" key={`${peripheral.vid}-${peripheral.pid}-${index}`}>
                            <div className="dv-periph-top">
                                <span className="dv-periph-icon">
                                    <Plug size={14} />
                                </span>
                                <div className="dv-periph-title">
                                    <strong>{peripheral.name || peripheral.vendor || "Périphérique inconnu"}</strong>
                                    {peripheral.vendor && peripheral.name ? (
                                        <span>{peripheral.vendor}</span>
                                    ) : null}
                                </div>
                            </div>
                            <div className="dv-periph-tags">
                                {peripheral.vid ? (
                                    <span className="dv-tag">VID {peripheral.vid}</span>
                                ) : null}
                                {peripheral.pid ? (
                                    <span className="dv-tag">PID {peripheral.pid}</span>
                                ) : null}
                                {(peripheral.categories || []).map((category, categoryIndex) => (
                                    <span
                                        className="dv-tag is-category"
                                        key={`${category}-${categoryIndex}`}
                                    >
                                        {category}
                                    </span>
                                ))}
                            </div>
                        </article>
                    ))}
                </div>
            </Panel>
        </div>
    );
}

function PeripheralsSection() {
    return (
        <SectionShell section="peripheriques">
            {(context) => <PeripheralsContent {...context} />}
        </SectionShell>
    );
}

export default PeripheralsSection;
