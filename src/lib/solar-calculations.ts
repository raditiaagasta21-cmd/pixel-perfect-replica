export interface ApplianceLoad {
  name: string;
  watts: number;
  hoursPerDay: number;
}

export interface ConsumptionResult {
  dailyWh: number;
  monthlyWh: number;
  dailyKwh: number;
  monthlyKwh: number;
  connectedWatts: number;
}

export interface BatteryResult {
  requiredWh: number;
  requiredAh: number;
}

export interface InverterResult {
  continuousWatts: number;
  surgeWatts: number;
}

export interface ChargeControllerInput {
  panelWatts: number;
  batteryVoltage: number;
  panelVoc: number;
  panelIsc: number;
  controllerMaxPvVoltage: number;
  controllerMaxPvCurrent: number;
  controllerType: "MPPT" | "PWM";
}

export interface ChargeControllerResult {
  recommendedOutputAmps: number;
  correctedArrayVoc: number;
  correctedArrayIsc: number;
  voltageWithinEnteredLimit: boolean;
  currentWithinEnteredLimit: boolean;
  notes: string[];
}

export interface SystemCosts {
  panels: number;
  batteries: number;
  inverter: number;
  controller: number;
  cablesAndProtection: number;
  mounting: number;
  installation: number;
}

export interface SystemPlanInputs {
  appliances: ApplianceLoad[];
  backupDays: number;
  batteryVoltage: number;
  peakSunHours: number;
  efficiency: number;
  startupSurgeWatts: number;
  costs: SystemCosts;
  compatibility?: SystemCompatibilitySpecs;
}

export interface SystemCompatibilitySpecs {
  arrayVoc?: number;
  arrayIsc?: number;
  arrayVmp?: number;
  controllerMaxPvVoltage?: number;
  controllerMaxPvCurrent?: number;
  controllerMaxChargeAmps?: number;
  controllerType?: "MPPT" | "PWM";
  inverterDcVoltage?: number;
}

export interface CompatibilityCheck {
  key: string;
  label: string;
  status: "pass" | "fail" | "not-entered" | "review";
  detail: string;
}

export interface SystemPlanResult {
  dailyWh: number;
  dailyKwh: number;
  panelWatts: number;
  dailyProductionWh: number;
  batteryWh: number;
  batteryAh: number;
  inverterWatts: number;
  surgeWatts: number;
  controllerAmps: number;
  estimatedBudget: number;
  compatibilityChecks: CompatibilityCheck[];
}

function requirePositive(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be greater than zero.`);
  }
}

function requireNonNegative(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} cannot be negative.`);
  }
}

function requireFraction(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0 || value > 1) {
    throw new Error(`${label} must be greater than 0 and no greater than 100%.`);
  }
}

export function calculateConsumption(appliances: readonly ApplianceLoad[]): ConsumptionResult {
  if (appliances.length === 0) {
    throw new Error("Add at least one appliance.");
  }

  const dailyWh = appliances.reduce((total, appliance) => {
    requirePositive(appliance.watts, `${appliance.name || "Appliance"} wattage`);
    if (!Number.isFinite(appliance.hoursPerDay) || appliance.hoursPerDay < 0 || appliance.hoursPerDay > 24) {
      throw new Error("Daily usage must be between 0 and 24 hours.");
    }
    return total + appliance.watts * appliance.hoursPerDay;
  }, 0);

  if (dailyWh <= 0) {
    throw new Error("Enter daily usage for at least one appliance.");
  }

  return {
    dailyWh,
    monthlyWh: dailyWh * 30,
    dailyKwh: dailyWh / 1000,
    monthlyKwh: (dailyWh * 30) / 1000,
    connectedWatts: appliances.reduce((total, appliance) => total + appliance.watts, 0),
  };
}

export function calculateSolarArray(
  dailyWh: number,
  peakSunHours: number,
  systemEfficiency: number,
): number {
  requirePositive(dailyWh, "Daily energy use");
  requirePositive(peakSunHours, "Peak sun hours");
  requireFraction(systemEfficiency, "System efficiency");
  return dailyWh / (peakSunHours * systemEfficiency);
}

export function calculateBatteryCapacity(
  dailyWh: number,
  backupDays: number,
  batteryVoltage: number,
  depthOfDischarge: number,
  systemEfficiency: number,
): BatteryResult {
  requirePositive(dailyWh, "Daily energy use");
  requirePositive(backupDays, "Backup days");
  requirePositive(batteryVoltage, "Battery voltage");
  requireFraction(depthOfDischarge, "Depth of discharge");
  requireFraction(systemEfficiency, "System efficiency");
  const requiredWh = (dailyWh * backupDays) / (depthOfDischarge * systemEfficiency);
  return { requiredWh, requiredAh: requiredWh / batteryVoltage };
}

export function calculateInverter(
  simultaneousWatts: number,
  startingSurgeWatts: number,
  safetyMarginPercent: number,
): InverterResult {
  requirePositive(simultaneousWatts, "Simultaneous appliance load");
  requireNonNegative(startingSurgeWatts, "Starting surge");
  requireNonNegative(safetyMarginPercent, "Safety margin");
  const margin = 1 + safetyMarginPercent / 100;
  return {
    continuousWatts: simultaneousWatts * margin,
    surgeWatts: Math.max(simultaneousWatts, startingSurgeWatts) * margin,
  };
}

export function calculateChargeController(input: ChargeControllerInput): ChargeControllerResult {
  requirePositive(input.panelWatts, "Solar array wattage");
  requirePositive(input.batteryVoltage, "Battery voltage");
  requirePositive(input.panelVoc, "Array open-circuit voltage");
  requirePositive(input.panelIsc, "Array short-circuit current");
  requirePositive(input.controllerMaxPvVoltage, "Controller maximum PV voltage");
  requirePositive(input.controllerMaxPvCurrent, "Controller maximum PV current");

  const correctedArrayVoc = input.panelVoc * 1.25;
  const correctedArrayIsc = input.panelIsc * 1.25;
  const voltageWithinEnteredLimit = correctedArrayVoc <= input.controllerMaxPvVoltage;
  const currentWithinEnteredLimit = correctedArrayIsc <= input.controllerMaxPvCurrent;
  const notes = [
    "The 25% checks are preliminary planning allowances; confirm the required code and temperature correction for the actual equipment and location.",
    input.controllerType === "PWM"
      ? "PWM controllers generally need a panel voltage matched to the battery bank; excess panel voltage is not converted into extra charging current."
      : "An MPPT controller can convert higher array voltage, but the real array Voc, Isc, power, and battery limits still must fit its datasheet.",
  ];

  return {
    recommendedOutputAmps: (input.panelWatts / input.batteryVoltage) * 1.25,
    correctedArrayVoc,
    correctedArrayIsc,
    voltageWithinEnteredLimit,
    currentWithinEnteredLimit,
    notes,
  };
}

export function calculateSystemCost(costs: SystemCosts): number {
  const amounts = Object.entries(costs);
  for (const [label, value] of amounts) {
    requireNonNegative(value, label.replace(/([A-Z])/g, " $1"));
  }
  return amounts.reduce((total, [, value]) => total + value, 0);
}

export function checkSystemCompatibility(
  inputs: SystemPlanInputs,
  result: Pick<SystemPlanResult, "panelWatts" | "controllerAmps">,
): CompatibilityCheck[] {
  const specs = inputs.compatibility ?? {};
  const limitCheck = (
    key: string,
    label: string,
    actual: number | undefined,
    limit: number | undefined,
    allowance: number,
    unit: string,
  ): CompatibilityCheck => {
    if (!actual || !limit || actual < 0 || limit < 0) {
      return { key, label, status: "not-entered", detail: `Enter the array ${unit} and the controller's actual ${unit} limit.` };
    }
    const adjusted = actual * allowance;
    const pass = adjusted <= limit;
    return {
      key,
      label,
      status: pass ? "pass" : "fail",
      detail: `${adjusted.toFixed(1)} ${unit} after the planning allowance vs ${limit} ${unit} entered.`,
    };
  };

  const checks: CompatibilityCheck[] = [
    limitCheck("pv-voltage", "PV voltage vs controller", specs.arrayVoc, specs.controllerMaxPvVoltage, 1.25, "V Voc"),
    limitCheck("pv-current", "PV current vs controller", specs.arrayIsc, specs.controllerMaxPvCurrent, 1.25, "A Isc"),
    {
      key: "controller-charge-current",
      label: "Estimated charge current vs controller",
      status: specs.controllerMaxChargeAmps && specs.controllerMaxChargeAmps > 0
        ? result.controllerAmps <= specs.controllerMaxChargeAmps ? "pass" : "fail"
        : "not-entered",
      detail: specs.controllerMaxChargeAmps && specs.controllerMaxChargeAmps > 0
        ? `${result.controllerAmps.toFixed(1)} A estimated vs ${specs.controllerMaxChargeAmps} A entered.`
        : "Enter the controller's actual maximum charge-current rating.",
    },
    {
      key: "inverter-battery-voltage",
      label: "Inverter DC input vs planned battery bus",
      status: specs.inverterDcVoltage && specs.inverterDcVoltage > 0
        ? specs.inverterDcVoltage === inputs.batteryVoltage ? "pass" : "fail"
        : "not-entered",
      detail: specs.inverterDcVoltage && specs.inverterDcVoltage > 0
        ? `${specs.inverterDcVoltage} V inverter input vs ${inputs.batteryVoltage} V planned bus; confirm operating ranges in both datasheets.`
        : "Enter the inverter's actual nominal DC input voltage.",
    },
  ];

  if (specs.controllerType === "PWM") {
    checks.push({
      key: "pwm-operating-voltage",
      label: "PWM operating-voltage match",
      status: specs.arrayVmp && specs.arrayVmp > 0 ? "review" : "not-entered",
      detail: specs.arrayVmp && specs.arrayVmp > 0
        ? `Array Vmp ${specs.arrayVmp} V entered; confirm hot-weather operating voltage and battery charging requirements in the actual datasheets.`
        : "Enter array Vmp, then verify operating voltage against the battery charging range and controller datasheet.",
    });
  }

  return checks;
}

export function calculateSystemPlan(inputs: SystemPlanInputs): SystemPlanResult {
  const consumption = calculateConsumption(inputs.appliances);
  const panelWatts = calculateSolarArray(consumption.dailyWh, inputs.peakSunHours, inputs.efficiency);
  const battery = calculateBatteryCapacity(
    consumption.dailyWh,
    inputs.backupDays,
    inputs.batteryVoltage,
    0.8,
    inputs.efficiency,
  );
  const inverter = calculateInverter(consumption.connectedWatts, inputs.startupSurgeWatts, 25);
  const controllerAmps = (panelWatts / inputs.batteryVoltage) * 1.25;

  const result: SystemPlanResult = {
    dailyWh: consumption.dailyWh,
    dailyKwh: consumption.dailyKwh,
    panelWatts,
    dailyProductionWh: panelWatts * inputs.peakSunHours * inputs.efficiency,
    batteryWh: battery.requiredWh,
    batteryAh: battery.requiredAh,
    inverterWatts: inverter.continuousWatts,
    surgeWatts: inverter.surgeWatts,
    controllerAmps,
    estimatedBudget: calculateSystemCost(inputs.costs),
    compatibilityChecks: [],
  };

  result.compatibilityChecks = checkSystemCompatibility(inputs, result);
  return result;
}