import { useState } from "react";
import { Network, Wifi } from "lucide-react";
import SectionShell from "./SectionShell";
import { Panel, SectionEmpty } from "./SectionUi";
import SelectClair from "../../../component/SelectClair";
import { extractNetworkSummary } from "../../../../fonction/deviceFonction";
import { formatDate,humanizeKey,formatField} from "../../../../fonction/utils/util";

function NetworkContent({ data, device }) {
    const [division, setDivision] = useState(15);
    const entries = extractNetworkSummary(data.reports) || [];

    if (!entries.length) {
        return (
            <SectionEmpty
                icon={Wifi}
                title="Aucune donnée réseau disponible"
                description="Aucun rapport réseau n’a été reçu pour cet appareil."
            />
        );
    }

    return (
        <div className="dv-panels">
            <Panel
                title="Connectivité"
                icon={Wifi}
                meta={device.modele || "Appareil"}
                className="span-12 dv-net-connectivity"
            >
                <dl className="dv-kv dv-kv--row">
                    <div>
                        <dt>Adresse IP</dt>
                        <dd className="dv-mono">{device.ip_adress || "—"}</dd>
                    </div>
                    <div>
                        <dt>Adresse MAC</dt>
                        <dd className="dv-mono">{device.mac_adress || "—"}</dd>
                    </div>
                    <div>
                        <dt>Modèle</dt>
                        <dd>{device.modele || "—"}</dd>
                    </div>
                    <div>
                        <dt>Filiale</dt>
                        <dd>{device.filiale || "—"}</dd>
                    </div>
                </dl>
            </Panel>

            <Panel
                title="Rapports réseau"
                icon={Network}
                meta={`${entries.length} relevé(s)`}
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

                <div className="dv-net-grid">
                    {entries.slice(0, division).map((entry, index) => {
                        const { time, ...fields } = entry;
                        return (
                            <article className="dv-net-card" key={`${time}-${index}`}>
                                <span className="dv-net-time dv-mono">
                                    {formatDate(time) || "—"}
                                </span>
                                <div className="dv-net-fields">
                                    {Object.entries(fields).map(([key, value]) => (
                                        <div className="dv-net-field" key={key}>
                                            <span>{humanizeKey(key)}</span>
                                            <strong className="dv-mono">{formatField(value)}</strong>
                                        </div>
                                    ))}
                                </div>
                            </article>
                        );
                    })}
                </div>
            </Panel>
        </div>
    );
}

function NetworkSection() {
    return (
        <SectionShell section="reseau">
            {(context) => <NetworkContent {...context} />}
        </SectionShell>
    );
}

export default NetworkSection;
