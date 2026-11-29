import { useState, type FormEvent } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, Metric, Notice, SectionHeading } from "@/components/solar/primitives";
import {
  calculateBatteryCapacity,
  calculateChargeController,
  calculateConsumption,
  calculateInverter,
  calculateSolarArray,
  calculateSystemCost,
  type ApplianceLoad,
  type SystemCosts,
} from "@/lib/solar-calculations";

type CalculatorId = "consumption" | "solar" | "battery" | "inverter" | "controller" | "cost";
type ResultMetric = { label: string; value: string; detail?: string };
type CalculationResult = { id: CalculatorId; metrics: ResultMetric[]; explanation: string; notes?: string[] };

const calculatorTabs: { id: CalculatorId; label: string }[] = [
  { id: "consumption", label: "Energy use" },
  { id: "solar", label: "Solar panels" },
  { id: "battery", label: "Battery" },
  { id: "inverter", label: "Inverter" },
  { id: "controller", label: "Controller" },
  { id: "cost", label: "System cost" },
];

const initialAppliances: ApplianceLoad[] = [
  { name: "LED lighting", watts: 60, hoursPerDay: 5 },
  { name: "Laptop", watts: 65, hoursPerDay: 4 },
];

const initialCosts: SystemCosts = {
  panels: 0,
  batteries: 0,
  inverter: 0,
  controller: 0,
  cablesAndProtection: 0,
  mounting: 0,
  installation: 0,
};

function NumberField({
  id,
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  hint,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
}) {
  return (
    <Field label={label} htmlFor={id} {...(hint === undefined ? {} : { hint })}>
      <Input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
    </Field>
  );
}

function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: decimals }).format(value);
}

export function SolarCalculators() {
  const [active, setActive] = useState<CalculatorId>("consumption");
  const [appliances, setAppliances] = useState<ApplianceLoad[]>(initialAppliances);
  const [dailyWh, setDailyWh] = useState(1600);
  const [peakSunHours, setPeakSunHours] = useState(4.5);
  const [efficiency, setEfficiency] = useState(0.8);
  const [backupDays, setBackupDays] = useState(2);
  const [batteryVoltage, setBatteryVoltage] = useState(12);
  const [depthOfDischarge, setDepthOfDischarge] = useState(0.8);
  const [simultaneousWatts, setSimultaneousWatts] = useState(800);
  const [startingSurgeWatts, setStartingSurgeWatts] = useState(1600);
  const [safetyMargin, setSafetyMargin] = useState(25);
  const [panelWatts, setPanelWatts] = useState(400);
  const [panelVoc, setPanelVoc] = useState(40);
  const [panelIsc, setPanelIsc] = useState(10);
  const [controllerMaxVoltage, setControllerMaxVoltage] = useState(60);
  const [controllerMaxCurrent, setControllerMaxCurrent] = useState(15);
  const [controllerType, setControllerType] = useState<"MPPT" | "PWM">("MPPT");
  const [costs, setCosts] = useState<SystemCosts>(initialCosts);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState("");

  const reset = () => {
    setResult(null);
    setError("");
    if (active === "consumption") setAppliances(initialAppliances.map((item) => ({ ...item })));
    if (active === "solar") {
      setDailyWh(1600);
      setPeakSunHours(4.5);
      setEfficiency(0.8);
    }
    if (active === "battery") {
      setDailyWh(1600);
      setBackupDays(2);
      setBatteryVoltage(12);
      setDepthOfDischarge(0.8);
      setEfficiency(0.9);
    }
    if (active === "inverter") {
      setSimultaneousWatts(800);
      setStartingSurgeWatts(1600);
      setSafetyMargin(25);
    }
    if (active === "controller") {
      setPanelWatts(400);
      setBatteryVoltage(12);
      setPanelVoc(40);
      setPanelIsc(10);
      setControllerMaxVoltage(60);
      setControllerMaxCurrent(15);
      setControllerType("MPPT");
    }
    if (active === "cost") setCosts({ ...initialCosts });
  };

  const runCalculation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    try {
      let nextResult: CalculationResult;
      if (active === "consumption") {
        const value = calculateConsumption(appliances);
        nextResult = {
          id: active,
          metrics: [
            { label: "Daily energy", value: `${formatNumber(value.dailyWh)} Wh`, detail: `${formatNumber(value.dailyKwh, 2)} kWh` },
            { label: "Monthly energy", value: `${formatNumber(value.monthlyWh)} Wh`, detail: `${formatNumber(value.monthlyKwh, 2)} kWh, using 30 days` },
            { label: "Connected load", value: `${formatNumber(value.connectedWatts)} W`, detail: "All listed appliance ratings added together" },
          ],
          explanation: "Daily energy is each appliance's watts multiplied by daily hours, then added together.",
        };
      } else if (active === "solar") {
        const watts = calculateSolarArray(dailyWh, peakSunHours, efficiency);
        nextResult = {
          id: active,
          metrics: [{ label: "Estimated array capacity", value: `${formatNumber(watts)} W`, detail: `${formatNumber(watts / 1000, 2)} kW before equipment selection` }],
          explanation: "Estimated panel watts = daily energy ÷ (peak sun hours × system efficiency).",
        };
      } else if (active === "battery") {
        const value = calculateBatteryCapacity(dailyWh, backupDays, batteryVoltage, depthOfDischarge, efficiency);
        nextResult = {
          id: active,
          metrics: [
            { label: "Required stored energy", value: `${formatNumber(value.requiredWh)} Wh`, detail: `${formatNumber(value.requiredWh / 1000, 2)} kWh` },
            { label: "Battery capacity", value: `${formatNumber(value.requiredAh)} Ah`, detail: `At a nominal ${formatNumber(batteryVoltage)} V` },
          ],
          explanation: "The estimate accounts for backup days, usable depth of discharge, and system efficiency.",
        };
      } else if (active === "inverter") {
        const value = calculateInverter(simultaneousWatts, startingSurgeWatts, safetyMargin);
        nextResult = {
          id: active,
          metrics: [
            { label: "Continuous capacity", value: `${formatNumber(value.continuousWatts)} W` },
            { label: "Surge capacity", value: `${formatNumber(value.surgeWatts)} W`, detail: "Confirm the required surge duration in the appliance and inverter specifications" },
          ],
          explanation: "The margin is added to the simultaneous running load and the larger of running or starting demand.",
        };
      } else if (active === "controller") {
        const value = calculateChargeController({
          panelWatts,
          batteryVoltage,
          panelVoc,
          panelIsc,
          controllerMaxPvVoltage: controllerMaxVoltage,
          controllerMaxPvCurrent: controllerMaxCurrent,
          controllerType,
        });
        nextResult = {
          id: active,
          metrics: [
            { label: "Preliminary charge current", value: `${formatNumber(value.recommendedOutputAmps, 1)} A`, detail: `For a ${formatNumber(batteryVoltage)} V battery bus` },
            { label: "Corrected array Voc", value: `${formatNumber(value.correctedArrayVoc, 1)} V`, detail: value.voltageWithinEnteredLimit ? "Within entered controller limit" : "Exceeds entered controller limit" },
            { label: "Corrected array Isc", value: `${formatNumber(value.correctedArrayIsc, 1)} A`, detail: value.currentWithinEnteredLimit ? "Within entered controller limit" : "Exceeds entered controller limit" },
          ],
          explanation: "The preliminary checks apply a 25% planning allowance to entered open-circuit voltage and short-circuit current.",
          notes: value.notes,
        };
      } else {
        const total = calculateSystemCost(costs);
        nextResult = {
          id: active,
          metrics: [{ label: "Estimated system total", value: formatNumber(total), detail: "Same currency units as the amounts entered" }],
          explanation: "The total adds the seven equipment, protection, mounting, and installation categories.",
        };
      }
      setResult(nextResult);
    } catch (caught) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "Check the entered values and try again.");
    }
  };

  const updateAppliance = (index: number, field: keyof ApplianceLoad, value: string | number) => {
    setAppliances((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  };

  const updateCost = (field: keyof SystemCosts, value: number) => {
    setCosts((current) => ({ ...current, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Planning tools" title="Solar calculators" description="Explore preliminary estimates with editable values. Always verify equipment ratings and local requirements." />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6" role="tablist" aria-label="Solar calculators">
        {calculatorTabs.map((tab) => (
          <Button key={tab.id} type="button" size="sm" variant={active === tab.id ? "default" : "outline"} role="tab" aria-selected={active === tab.id} onClick={() => { setActive(tab.id); setResult(null); setError(""); }}>
            {tab.label}
          </Button>
        ))}
      </div>

      <section className="border border-border bg-card p-4 sm:p-6">
        <form className="space-y-5" onSubmit={runCalculation}>
          {active === "consumption" ? (
            <div className="space-y-4">
              <div>
                <h2 className="font-semibold text-foreground">Electricity consumption</h2>
                <p className="mt-1 text-sm text-muted-foreground">List each appliance and its typical daily use.</p>
              </div>
              <div className="space-y-3">
                {appliances.map((appliance, index) => (
                  <div key={`appliance-${index}`} className="grid gap-3 border-b border-border pb-3 sm:grid-cols-[minmax(0,1.3fr)_1fr_1fr_auto] sm:items-end">
                    <Field label={`Appliance ${index + 1}`} htmlFor={`appliance-name-${index}`}>
                      <Input id={`appliance-name-${index}`} value={appliance.name} onChange={(event) => updateAppliance(index, "name", event.currentTarget.value)} />
                    </Field>
                    <NumberField id={`appliance-watts-${index}`} label="Power (W)" value={appliance.watts} onChange={(value) => updateAppliance(index, "watts", value)} min={0.01} step={1} />
                    <NumberField id={`appliance-hours-${index}`} label="Hours per day" value={appliance.hoursPerDay} onChange={(value) => updateAppliance(index, "hoursPerDay", value)} min={0} max={24} step={0.25} />
                    <Button type="button" variant="ghost" size="icon" aria-label={`Remove appliance ${index + 1}`} onClick={() => setAppliances((current) => current.filter((_, itemIndex) => itemIndex !== index))}>
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" onClick={() => setAppliances((current) => [...current, { name: "New appliance", watts: 50, hoursPerDay: 1 }])}>
                <Plus aria-hidden="true" /> Add appliance
              </Button>
            </div>
          ) : null}

          {active === "solar" ? (
            <div className="space-y-4">
              <h2 className="font-semibold text-foreground">Solar panel capacity</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <NumberField id="solar-daily-wh" label="Daily energy (Wh)" value={dailyWh} onChange={setDailyWh} min={0.01} />
                <NumberField id="solar-sun-hours" label="Peak sun hours" value={peakSunHours} onChange={setPeakSunHours} min={0.01} step={0.1} />
                <NumberField id="solar-efficiency" label="System efficiency (%)" value={efficiency * 100} onChange={(value) => setEfficiency(value / 100)} min={0.01} max={100} step={1} />
              </div>
            </div>
          ) : null}

          {active === "battery" ? (
            <div className="space-y-4">
              <h2 className="font-semibold text-foreground">Battery capacity</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <NumberField id="battery-daily-wh" label="Daily energy (Wh)" value={dailyWh} onChange={setDailyWh} min={0.01} />
                <NumberField id="battery-backup-days" label="Backup days" value={backupDays} onChange={setBackupDays} min={0.01} step={0.5} />
                <NumberField id="battery-voltage" label="Battery voltage (V)" value={batteryVoltage} onChange={setBatteryVoltage} min={0.01} />
                <NumberField id="battery-dod" label="Depth of discharge (%)" value={depthOfDischarge * 100} onChange={(value) => setDepthOfDischarge(value / 100)} min={0.01} max={100} />
                <NumberField id="battery-efficiency" label="System efficiency (%)" value={efficiency * 100} onChange={(value) => setEfficiency(value / 100)} min={0.01} max={100} />
              </div>
            </div>
          ) : null}

          {active === "inverter" ? (
            <div className="space-y-4">
              <h2 className="font-semibold text-foreground">Inverter capacity</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <NumberField id="inverter-running-watts" label="Simultaneous running load (W)" value={simultaneousWatts} onChange={setSimultaneousWatts} min={0.01} />
                <NumberField id="inverter-surge-watts" label="Starting surge (W)" value={startingSurgeWatts} onChange={setStartingSurgeWatts} min={0} />
                <NumberField id="inverter-margin" label="Safety margin (%)" value={safetyMargin} onChange={setSafetyMargin} min={0} step={5} />
              </div>
            </div>
          ) : null}

          {active === "controller" ? (
            <div className="space-y-4">
              <h2 className="font-semibold text-foreground">Charge controller estimate</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <NumberField id="controller-panel-watts" label="Array power (W)" value={panelWatts} onChange={setPanelWatts} min={0.01} />
                <NumberField id="controller-battery-voltage" label="Battery voltage (V)" value={batteryVoltage} onChange={setBatteryVoltage} min={0.01} />
                <NumberField id="controller-panel-voc" label="Array Voc (V)" value={panelVoc} onChange={setPanelVoc} min={0.01} />
                <NumberField id="controller-panel-isc" label="Array Isc (A)" value={panelIsc} onChange={setPanelIsc} min={0.01} step={0.1} />
                <NumberField id="controller-max-voc" label="Controller maximum PV voltage (V)" value={controllerMaxVoltage} onChange={setControllerMaxVoltage} min={0.01} />
                <NumberField id="controller-max-isc" label="Controller maximum PV current (A)" value={controllerMaxCurrent} onChange={setControllerMaxCurrent} min={0.01} step={0.1} />
              </div>
              <Field label="Controller type" htmlFor="controller-type" hint="PWM operating voltage must also match the battery charging range.">
                <select id="controller-type" value={controllerType} onChange={(event) => setControllerType(event.currentTarget.value === "PWM" ? "PWM" : "MPPT")} className="flex h-10 w-full border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <option value="MPPT">MPPT</option>
                  <option value="PWM">PWM</option>
                </select>
              </Field>
            </div>
          ) : null}

          {active === "cost" ? (
            <div className="space-y-4">
              <h2 className="font-semibold text-foreground">Solar system cost</h2>
              <p className="text-sm text-muted-foreground">Enter every amount in the same currency. Leave unknown items at zero until you have a quote.</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <NumberField id="cost-panels" label="Solar panels" value={costs.panels} onChange={(value) => updateCost("panels", value)} min={0} step={10} />
                <NumberField id="cost-batteries" label="Batteries" value={costs.batteries} onChange={(value) => updateCost("batteries", value)} min={0} step={10} />
                <NumberField id="cost-inverter" label="Inverter" value={costs.inverter} onChange={(value) => updateCost("inverter", value)} min={0} step={10} />
                <NumberField id="cost-controller" label="Charge controller" value={costs.controller} onChange={(value) => updateCost("controller", value)} min={0} step={10} />
                <NumberField id="cost-protection" label="Cables and protection" value={costs.cablesAndProtection} onChange={(value) => updateCost("cablesAndProtection", value)} min={0} step={10} />
                <NumberField id="cost-mounting" label="Mounting equipment" value={costs.mounting} onChange={(value) => updateCost("mounting", value)} min={0} step={10} />
                <NumberField id="cost-installation" label="Installation" value={costs.installation} onChange={(value) => updateCost("installation", value)} min={0} step={10} />
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <Button type="submit">Calculate estimate</Button>
            <Button type="button" variant="outline" onClick={reset}><RotateCcw aria-hidden="true" /> Reset values</Button>
          </div>
        </form>
      </section>

      {error ? <Notice kind="warning" title="Check the entered values">{error}</Notice> : null}
      {result?.id === active ? (
        <section aria-live="polite" className="space-y-4 border-t border-border pt-5">
          <h2 className="text-lg font-semibold text-foreground">Preliminary result</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.metrics.map((metric) => <Metric key={metric.label} {...metric} />)}
          </div>
          <p className="text-sm leading-6 text-muted-foreground">{result.explanation}</p>
          {result.notes?.map((note) => <p key={note} className="text-sm leading-6 text-muted-foreground">{note}</p>)}
          <p className="border-l-2 border-solar-yellow pl-3 text-xs leading-5 text-muted-foreground">Planning estimate only. Confirm seasonal conditions, complete equipment datasheets, code requirements, and a qualified design before purchasing or installation.</p>
        </section>
      ) : null}
    </div>
  );
}