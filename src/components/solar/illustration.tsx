const diagrams: Record<string, { title: string; labels: [string, string, string]; note: string }> = {
  energy: { title: "From sunlight to useful energy", labels: ["Sunlight", "PV cells", "Useful power"], note: "The panel generates DC; storage and conversion are separate jobs." },
  cell: { title: "Inside a solar module", labels: ["Photons", "Semiconductor", "DC current"], note: "Light frees charge carriers, and the cell's electric field separates them." },
  cells: { title: "Cell technology", labels: ["Cell material", "Module", "Array"], note: "Cell chemistry and module construction shape performance and fit." },
  circuit: { title: "A simple electrical model", labels: ["Voltage", "Current", "Resistance"], note: "For a simple resistive circuit, voltage, current, and resistance follow V = I × R." },
  units: { title: "Power over time becomes energy", labels: ["Watts", "Hours", "Watt-hours"], note: "A 60 W load used for 5 hours consumes about 300 Wh." },
  waves: { title: "DC to AC", labels: ["DC source", "Inverter", "AC load"], note: "The inverter must match the load's voltage, waveform, frequency, and demand." },
  panel: { title: "Build an array from rated modules", labels: ["Module", "Series / parallel", "Array limits"], note: "Check array Voc, Isc, power, and configuration against the controller datasheet." },
  sun: { title: "Estimate daily solar resource", labels: ["Sunlight", "Peak sun hours", "Daily energy"], note: "Peak sun hours describe equivalent full-sun energy, not daylight duration." },
  shade: { title: "Shade can limit a string", labels: ["Partial shade", "Current limit", "Lower output"], note: "Bypass diodes can reduce some effects but do not make shade harmless." },
  offgrid: { title: "Typical off-grid energy path", labels: ["PV array", "Controller", "Battery → load"], note: "An inverter is added for compatible AC loads; protection is required throughout." },
  "off-grid": { title: "Off-grid system", labels: ["PV array", "Controller", "Battery + loads"], note: "Storage and seasonal solar resource must be sized for the intended autonomy." },
  "grid-tied": { title: "Grid-tied system", labels: ["PV array", "Grid inverter", "Utility grid"], note: "Interconnection requires approval and qualified professional design." },
  hybrid: { title: "Hybrid system", labels: ["PV array", "Hybrid inverter", "Battery + grid"], note: "Backup behavior depends on approved equipment and the installed load circuits." },
  default: { title: "Solar system building blocks", labels: ["Generation", "Control", "Storage / load"], note: "Verify every component's ratings and the complete system architecture." },
};

export function SolarIllustration({ kind }: { kind: string }) {
  const diagram = diagrams[kind] ?? diagrams["default"];
  if (!diagram) return null;

  return (
    <figure className="overflow-hidden border border-border bg-card">
      <figcaption className="border-b border-border px-4 py-3 text-sm font-semibold text-foreground">
        {diagram.title}
      </figcaption>
      <div className="px-3 py-4 sm:px-5">
        <svg viewBox="0 0 660 150" role="img" aria-label={`${diagram.labels.join(" to ")} diagram`} className="h-auto w-full">
          <path d="M186 70h44m-9-8 9 8-9 8M416 70h44m-9-8 9 8-9 8" className="fill-none stroke-primary" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <g>
            <rect x="25" y="24" width="160" height="92" rx="5" className="fill-secondary stroke-primary" strokeWidth="2" />
            <circle cx="105" cy="55" r="13" className="fill-solar-yellow" />
            <path d="M105 33v-7m0 58v-7M83 55h-7m58 0h-7M89 39l-5-5m42 42-5-5m0-32 5-5m-42 42 5-5" className="fill-none stroke-primary" strokeWidth="2" strokeLinecap="round" />
            <text x="105" y="98" textAnchor="middle" className="fill-foreground text-[12px] font-medium">{diagram.labels[0]}</text>
          </g>
          <g>
            <rect x="250" y="24" width="160" height="92" rx="5" className="fill-muted stroke-primary" strokeWidth="2" />
            <path d="M285 44h90v34h-90zM298 44l-8 34m30-34-8 34m30-34-8 34m30-34-8 34M285 61h90" className="fill-none stroke-primary" strokeWidth="1.5" />
            <text x="330" y="101" textAnchor="middle" className="fill-foreground text-[12px] font-medium">{diagram.labels[1]}</text>
          </g>
          <g>
            <rect x="475" y="24" width="160" height="92" rx="5" className="fill-card stroke-primary" strokeWidth="2" />
            <path d="M530 47h40v38h-40zM523 57h7m40 0h7M538 39h24m-24 54h24" className="fill-none stroke-primary" strokeWidth="2" strokeLinecap="round" />
            <text x="555" y="105" textAnchor="middle" className="fill-foreground text-[12px] font-medium">{diagram.labels[2]}</text>
          </g>
        </svg>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">{diagram.note}</p>
      </div>
    </figure>
  );
}

export function SystemFlow({ steps }: { steps: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label={`System flow: ${steps.join(" then ")}`}>
      {steps.map((step, index) => (
        <span className="contents" key={`${step}-${index}`}>
          <span className="border border-border bg-card px-3 py-2 text-xs font-medium text-foreground">{step}</span>
          {index < steps.length - 1 ? <span className="text-primary" aria-hidden="true">→</span> : null}
        </span>
      ))}
    </div>
  );
}