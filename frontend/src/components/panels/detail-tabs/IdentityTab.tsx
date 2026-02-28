import type { Vessel } from '../../../types';

function Field({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-white/5">
      <span className="text-xs text-zinc-500">{label}</span>
      <span className="text-xs font-mono text-zinc-200">
        {value ?? '—'}
      </span>
    </div>
  );
}

export function IdentityTab({ vessel }: { vessel: Vessel }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
          Identification
        </h3>
        <Field label="Name" value={vessel.name} />
        <Field label="MMSI" value={vessel.mmsi} />
        <Field label="IMO" value={vessel.imo} />
        <Field label="Callsign" value={vessel.callsign} />
        <Field label="Flag" value={vessel.flag} />
        <Field label="Type" value={vessel.type_label} />
      </div>

      <div>
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
          Dimensions
        </h3>
        <Field label="Length" value={vessel.length_m ? `${vessel.length_m} m` : undefined} />
        <Field label="Width" value={vessel.width_m ? `${vessel.width_m} m` : undefined} />
        <Field label="Draught" value={vessel.draught_m ? `${vessel.draught_m} m` : undefined} />
      </div>

      <div>
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
          Navigation
        </h3>
        <Field
          label="Position"
          value={`${vessel.lat.toFixed(4)}, ${vessel.lon.toFixed(4)}`}
        />
        <Field
          label="Speed"
          value={vessel.sog != null ? `${vessel.sog.toFixed(1)} kn` : undefined}
        />
        <Field
          label="Course"
          value={vessel.cog != null ? `${vessel.cog.toFixed(1)}°` : undefined}
        />
        <Field
          label="Heading"
          value={vessel.heading != null ? `${vessel.heading}°` : undefined}
        />
        <Field label="Destination" value={vessel.destination} />
        <Field label="Last Seen" value={vessel.last_seen} />
      </div>

      <div>
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
          Risk Assessment
        </h3>
        <Field label="Status" value={vessel.status} />
        <Field label="Risk Score" value={vessel.risk_score.toFixed(2)} />
      </div>
    </div>
  );
}
