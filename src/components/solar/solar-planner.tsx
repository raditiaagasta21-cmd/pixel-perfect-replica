import { useEffect, useState, type ChangeEvent } from "react";
import { Download, FileUp, Plus, Save, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, Metric, Notice, SectionHeading } from "@/components/solar/primitives";
import { SystemFlow } from "@/components/solar/illustration";
import {
  calculateSystemPlan,
  type ApplianceLoad,
  type CompatibilityCheck,
  type SystemCompatibilitySpecs,
  type SystemPlanInputs,
  type SystemPlanResult,
} from "@/lib/solar-calculations";
import {
  deleteSolarPlan,
  importSolarPlans,
  loadSavedSolarPlans,
  saveSolarPlan,
  type SavedSolarPlan,
} from "@/lib/solar-storage";

type NumericCompatibilityKey = Exclude<keyof SystemCompatibilitySpecs, "controllerType">;
type PlanCalculation = { inputs: SystemPlanInputs; result: SystemPlanResult };

const emptyCosts: SystemPlanInputs["costs"] = {
  panels: 0,
  batteries: 0,
  inverter: 0,
  controller: 0,
  cablesAndProtection: 0,
  mounting: 0,
  installation: 0,
};

function defaultInputs(): SystemPlanInputs {
  return {
    appliances: [
      { name: "LED lighting", watts: 40, hoursPerDay: 5 },
      { name: "Router", watts: 12, hoursPerDay: 24 },
      { name: "Laptop", watts: 65, hoursPerDay: 4 },
      { name: "Refrigerator (average) ", watts: 80, hoursPerDay: 12 },
    ],
    backupDays: 2,
    batteryVoltage: 12,
    peakSunHours: 4.5,
    efficiency: 0.8,
    startupSurgeWatts: 1000,
    costs: { ...emptyCosts },
    compatibility: { controllerType: "MPPT" },
  };
}

function NumberField({
  id,
  label,
  value,
  onChange,
  min = 0,
  max,
  step = "any",
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number | "any";
}) {
  return (
    <Field label={label} htmlFor={id}>
      <Input id={id} type="number" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.currentTarget.value))} />
    </Field>
  );
}

function money(value: number): string {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value);
}

function CheckRow({ check }: { check: CompatibilityCheck }) {
  const label = check.status === "pass" ? "Within entered limit" : check.status === "fail" ? "Exceeds entered limit" : check.status === "review" ? "Manual review required" : "Specifications needed";
  const color = check.status === "pass" ? "text-primary" : check.status === "fail" ? "text-destructive" : "text-muted-foreground";
  return (
    <li className="flex flex-col gap-1 border-b border-border py-3 last:border-b-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="min-w-0"><p className="text-sm font-medium text-foreground">{check.label}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{check.detail}</p></div>
      <span className={`shrink-0 text-xs font-semibold ${color}`}>{label}</span>
    </li>
  );
}

export function SolarPlanner() {
  const [inputs, setInputs] = useState<SystemPlanInputs>(defaultInputs);
  const [planName, setPlanName] = useState("My off-grid plan");
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [calculation, setCalculation] = useState<PlanCalculation | null>(null);
  const [savedPlans, setSavedPlans] = useState<SavedSolarPlan[]>([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void loadSavedSolarPlans().then((plans) => { if (active) setSavedPlans(plans); });
    return () => { active = false; };
  }, []);

  const updateInputs = (updater: (current: SystemPlanInputs) => SystemPlanInputs) => {
    setInputs(updater);
    setCalculation(null);
    setNotice("");
    setError("");
  };

  const updateAppliance = (index: number, field: keyof ApplianceLoad, value: string | number) => {
    updateInputs((current) => ({
      ...current,
      appliances: current.appliances.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item),
    }));
  };

  const updateCost = (field: keyof SystemPlanInputs["costs"], value: number) => {
    updateInputs((current) => ({ ...current, costs: { ...current.costs, [field]: value } }));
  };

  const updateCompatibilityNumber = (field: NumericCompatibilityKey, value: string) => {
    const numberValue = value.trim() === "" ? undefined : Number(value);
    updateInputs((current) => {
      const compatibility = { ...(current.compatibility ?? {}) };
      if (numberValue === undefined) delete compatibility[field];
      else compatibility[field] = numberValue;
      return { ...current, compatibility };
    });
  };

  const calculate = () => {
    setError("");
    setNotice("");
    try {
      setCalculation({ inputs, result: calculateSystemPlan(inputs) });
    } catch (caught) {
      setCalculation(null);
      setError(caught instanceof Error ? caught.message : "Check the entered values and try again.");
    }
  };

  const savePlan = async () => {
    if (!calculation) {
      setError("Calculate the plan before saving it.");
      return;
    }
    const name = planName.trim();
    if (!name) {
      setError("Enter a name for this plan.");
      return;
    }
    const id = currentId ?? `solar-plan-${Date.now()}`;
    const saved: SavedSolarPlan = { id, name, updatedAt: Date.now(), inputs: calculation.inputs, result: calculation.result };
    await saveSolarPlan(saved);
    setSavedPlans(await loadSavedSolarPlans());
    setCurrentId(id);
    setNotice(`“${name}” saved on this device.`);
    setError("");
  };

  const openPlan = (plan: SavedSolarPlan) => {
    setInputs(plan.inputs);
    setPlanName(plan.name);
    setCurrentId(plan.id);
    setCalculation({ inputs: plan.inputs, result: plan.result });
    setNotice(`Opened “${plan.name}”.`);
    setError("");
  };

  const removePlan = async (plan: SavedSolarPlan) => {
    if (!window.confirm(`Delete “${plan.name}” from this device?`)) return;
    await deleteSolarPlan(plan.id);
    setSavedPlans(await loadSavedSolarPlans());
    if (currentId === plan.id) {
      setCurrentId(null);
      setCalculation(null);
      setPlanName("My off-grid plan");
    }
    setNotice(`“${plan.name}” deleted.`);
  };

  const exportPlans = () => {
    if (savedPlans.length === 0) {
      setError("Save a plan before exporting.");
      return;
    }
    const blob = new Blob([JSON.stringify(savedPlans, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "solar-system-plans.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("Saved plans exported as JSON.");
    setError("");
  };

  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    try {
      const imported = await importSolarPlans(await file.text());
      setSavedPlans(imported);
      setNotice(`${imported.length} saved plan${imported.length === 1 ? "" : "s"} imported.`);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The selected file could not be imported.");
    } finally {
      event.currentTarget.value = "";
    }
  };

  const compatibility = inputs.compatibility ?? {};
  const compatibilityValue = (field: NumericCompatibilityKey) => {
    const value = compatibility[field];
    return value === undefined ? "" : String(value);
  };

  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="System designer" title="Plan a small solar system" description="Build an energy budget, check entered equipment ratings, and keep multiple plans on this device." />
      <Notice kind="warning" title="Preliminary planning only">
        This tool does not verify a real installation. Compatibility remains unknown until actual datasheet values are entered; voltage, current, battery chemistry, protection, temperature, and local rules need expert review.
      </Notice>

      <section className="space-y-5 border-t border-border pt-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Field label="Plan name" htmlFor="solar-plan-name" className="sm:max-w-sm">
            <Input id="solar-plan-name" value={planName} onChange={(event) => setPlanName(event.currentTarget.value)} />
          </Field>
          {currentId ? <span className="text-xs font-medium text-primary">Editing a saved plan</span> : <span className="text-xs text-muted-foreground">Unsaved plan</span>}
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div><h2 className="font-semibold text-foreground">Daily appliance use</h2><p className="mt-1 text-sm text-muted-foreground">Enter average watts and hours per day for each load.</p></div>
            <Button type="button" variant="outline" size="sm" onClick={() => updateInputs((current) => ({ ...current, appliances: [...current.appliances, { name: "New appliance", watts: 50, hoursPerDay: 1 }] }))}><Plus aria-hidden="true" /> Add appliance</Button>
          </div>
          <div className="space-y-3">
            {inputs.appliances.map((appliance, index) => (
              <div key={`plan-load-${index}`} className="grid gap-3 border-b border-border pb-3 sm:grid-cols-[minmax(0,1.3fr)_1fr_1fr_auto] sm:items-end">
                <Field label={`Appliance ${index + 1}`} htmlFor={`plan-appliance-name-${index}`}>
                  <Input id={`plan-appliance-name-${index}`} value={appliance.name} onChange={(event) => updateAppliance(index, "name", event.currentTarget.value)} />
                </Field>
                <NumberField id={`plan-appliance-watts-${index}`} label="Power (W)" value={appliance.watts} onChange={(value) => updateAppliance(index, "watts", value)} min={0.01} />
                <NumberField id={`plan-appliance-hours-${index}`} label="Hours per day" value={appliance.hoursPerDay} onChange={(value) => updateAppliance(index, "hoursPerDay", value)} min={0} max={24} step={0.25} />
                <Button type="button" variant="ghost" size="icon" aria-label={`Remove appliance ${index + 1}`} onClick={() => updateInputs((current) => ({ ...current, appliances: current.appliances.filter((_, itemIndex) => itemIndex !== index) }))}><Trash2 aria-hidden="true" /></Button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField id="plan-backup-days" label="Battery backup days" value={inputs.backupDays} onChange={(value) => updateInputs((current) => ({ ...current, backupDays: value }))} min={0.5} step={0.5} />
          <NumberField id="plan-battery-voltage" label="Battery voltage (V)" value={inputs.batteryVoltage} onChange={(value) => updateInputs((current) => ({ ...current, batteryVoltage: value }))} min={0.01} />
          <NumberField id="plan-sun-hours" label="Peak sun hours" value={inputs.peakSunHours} onChange={(value) => updateInputs((current) => ({ ...current, peakSunHours: value }))} min={0.1} step={0.1} />
          <NumberField id="plan-efficiency" label="System efficiency (%)" value={inputs.efficiency * 100} onChange={(value) => updateInputs((current) => ({ ...current, efficiency: value / 100 }))} min={1} max={100} step={1} />
          <NumberField id="plan-starting-surge" label="Starting surge allowance (W)" value={inputs.startupSurgeWatts} onChange={(value) => updateInputs((current) => ({ ...current, startupSurgeWatts: value }))} min={0} />
        </div>

        <section className="space-y-4 border-t border-border pt-5">
          <div><h2 className="font-semibold text-foreground">Actual equipment specifications</h2><p className="mt-1 text-sm text-muted-foreground">Copy these values from the equipment datasheets. Blank values are not treated as compatible.</p></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <NumberField id="spec-array-voc" label="Array Voc (V)" value={Number(compatibilityValue("arrayVoc")) || 0} onChange={(value) => updateCompatibilityNumber("arrayVoc", value === 0 ? "" : String(value))} min={0} />
            <NumberField id="spec-array-isc" label="Array Isc (A)" value={Number(compatibilityValue("arrayIsc")) || 0} onChange={(value) => updateCompatibilityNumber("arrayIsc", value === 0 ? "" : String(value))} min={0} step={0.1} />
            <NumberField id="spec-array-vmp" label="Array Vmp (V)" value={Number(compatibilityValue("arrayVmp")) || 0} onChange={(value) => updateCompatibilityNumber("arrayVmp", value === 0 ? "" : String(value))} min={0} />
            <NumberField id="spec-controller-max-voc" label="Controller maximum PV voltage (V)" value={Number(compatibilityValue("controllerMaxPvVoltage")) || 0} onChange={(value) => updateCompatibilityNumber("controllerMaxPvVoltage", value === 0 ? "" : String(value))} min={0} />
            <NumberField id="spec-controller-max-current" label="Controller maximum PV current (A)" value={Number(compatibilityValue("controllerMaxPvCurrent")) || 0} onChange={(value) => updateCompatibilityNumber("controllerMaxPvCurrent", value === 0 ? "" : String(value))} min={0} step={0.1} />
            <NumberField id="spec-controller-charge-current" label="Controller maximum charge current (A)" value={Number(compatibilityValue("controllerMaxChargeAmps")) || 0} onChange={(value) => updateCompatibilityNumber("controllerMaxChargeAmps", value === 0 ? "" : String(value))} min={0} step={0.1} />
            <NumberField id="spec-inverter-voltage" label="Inverter DC input voltage (V)" value={Number(compatibilityValue("inverterDcVoltage")) || 0} onChange={(value) => updateCompatibilityNumber("inverterDcVoltage", value === 0 ? "" : String(value))} min={0} />
          </div>
          <Field label="Controller type" htmlFor="plan-controller-type">
            <select id="plan-controller-type" value={compatibility.controllerType ?? "MPPT"} onChange={(event) => updateInputs((current) => ({ ...current, compatibility: { ...(current.compatibility ?? {}), controllerType: event.currentTarget.value === "PWM" ? "PWM" : "MPPT" } }))} className="flex h-10 w-full border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:max-w-xs">
              <option value="MPPT">MPPT</option><option value="PWM">PWM</option>
            </select>
          </Field>
        </section>

        <section className="space-y-4 border-t border-border pt-5">
          <div><h2 className="font-semibold text-foreground">Budget checklist</h2><p className="mt-1 text-sm text-muted-foreground">Use one currency throughout; leave unknown prices at zero.</p></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <NumberField id="plan-cost-panels" label="Solar panels" value={inputs.costs.panels} onChange={(value) => updateCost("panels", value)} />
            <NumberField id="plan-cost-batteries" label="Batteries" value={inputs.costs.batteries} onChange={(value) => updateCost("batteries", value)} />
            <NumberField id="plan-cost-inverter" label="Inverter" value={inputs.costs.inverter} onChange={(value) => updateCost("inverter", value)} />
            <NumberField id="plan-cost-controller" label="Charge controller" value={inputs.costs.controller} onChange={(value) => updateCost("controller", value)} />
            <NumberField id="plan-cost-protection" label="Cables and protection" value={inputs.costs.cablesAndProtection} onChange={(value) => updateCost("cablesAndProtection", value)} />
            <NumberField id="plan-cost-mounting" label="Mounting equipment" value={inputs.costs.mounting} onChange={(value) => updateCost("mounting", value)} />
            <NumberField id="plan-cost-installation" label="Installation" value={inputs.costs.installation} onChange={(value) => updateCost("installation", value)} />
          </div>
        </section>

        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <Button type="button" onClick={calculate}>Calculate plan</Button>
          <Button type="button" variant="outline" onClick={() => void savePlan()}><Save aria-hidden="true" /> {currentId ? "Update saved plan" : "Save plan"}</Button>
          <Button type="button" variant="outline" onClick={() => { setInputs(defaultInputs()); setPlanName("My off-grid plan"); setCurrentId(null); setCalculation(null); setNotice(""); setError(""); }}>Reset plan</Button>
        </div>
      </section>

      {error ? <Notice kind="warning" title="Action needed">{error}</Notice> : null}
      {notice ? <p role="status" className="text-sm text-primary">{notice}</p> : null}

      {calculation ? (
        <section aria-live="polite" className="space-y-5 border-t border-border pt-5">
          <div><p className="text-xs font-semibold uppercase text-primary">Preliminary plan</p><h2 className="mt-1 text-xl font-semibold text-foreground">{planName}</h2></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Daily energy" value={`${money(calculation.result.dailyWh)} Wh`} detail={`${calculation.result.dailyKwh.toFixed(2)} kWh`} />
            <Metric label="Suggested array" value={`${money(calculation.result.panelWatts)} W`} detail={`Est. ${money(calculation.result.dailyProductionWh)} Wh/day`} />
            <Metric label="Battery estimate" value={`${money(calculation.result.batteryWh)} Wh`} detail={`${money(calculation.result.batteryAh)} Ah at ${inputs.batteryVoltage} V`} />
            <Metric label="Inverter estimate" value={`${money(calculation.result.inverterWatts)} W`} detail={`${money(calculation.result.surgeWatts)} W estimated surge`} />
            <Metric label="Controller output" value={`${calculation.result.controllerAmps.toFixed(1)} A`} detail="Preliminary charge-current estimate" />
            <Metric label="Estimated budget" value={money(calculation.result.estimatedBudget)} detail="Same currency units as entered" />
          </div>
          <div className="space-y-2"><h3 className="text-sm font-semibold text-foreground">System architecture</h3><SystemFlow steps={["PV array", "Charge controller", "Battery + protection", "Inverter / loads"]} /></div>
          <section className="border-t border-border pt-4">
            <h3 className="text-sm font-semibold text-foreground">Equipment compatibility review</h3>
            <ul className="mt-2">{calculation.result.compatibilityChecks.map((check) => <CheckRow key={check.key} check={check} />)}</ul>
          </section>
          <p className="border-l-2 border-solar-yellow pl-3 text-xs leading-5 text-muted-foreground">Estimates use simplified assumptions including an 80% battery depth of discharge and a 25% inverter/controller planning allowance. They are not construction specifications.</p>
        </section>
      ) : null}

      <section className="space-y-4 border-t border-border pt-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="text-lg font-semibold text-foreground">Saved plans</h2><p className="mt-1 text-sm text-muted-foreground">Stored on this device; export a copy before changing devices.</p></div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={exportPlans}><Download aria-hidden="true" /> Export JSON</Button>
            <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 border border-input bg-background px-3 text-sm font-medium text-foreground hover:bg-accent">
              <FileUp className="size-4" aria-hidden="true" /> Import JSON
              <Input type="file" accept="application/json,.json" className="sr-only" aria-label="Import saved solar plans from JSON" onChange={(event) => void importFile(event)} />
            </label>
          </div>
        </div>
        {savedPlans.length === 0 ? <p className="border-y border-border py-4 text-sm text-muted-foreground">No saved plans yet.</p> : (
          <ul className="divide-y divide-border border-y border-border">
            {savedPlans.map((plan) => (
              <li key={plan.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <button type="button" className="min-w-0 flex-1 text-left" onClick={() => openPlan(plan)}>
                  <span className="block truncate text-sm font-semibold text-foreground">{plan.name}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{plan.result.dailyKwh.toFixed(2)} kWh/day · {new Date(plan.updatedAt).toLocaleDateString()}</span>
                </button>
                <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${plan.name}`} onClick={() => void removePlan(plan)}><Trash2 aria-hidden="true" /></Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}