import { describe, expect, it } from "vitest";

import {
  calculateBatteryCapacity,
  calculateChargeController,
  calculateConsumption,
  calculateInverter,
  calculateSolarArray,
  calculateSystemCost,
  calculateSystemPlan,
} from "@/lib/solar-calculations";

describe("solar planning formulas", () => {
  it("calculates daily and monthly appliance energy", () => {
    const result = calculateConsumption([{ name: "Lamp", watts: 100, hoursPerDay: 4 }]);
    expect(result.dailyWh).toBe(400);
    expect(result.monthlyWh).toBe(12_000);
    expect(result.dailyKwh).toBe(0.4);
  });

  it("sizes a preliminary array from daily energy, sun hours, and efficiency", () => {
    expect(calculateSolarArray(1_600, 4, 0.8)).toBe(500);
  });

  it("calculates required battery watt-hours and amp-hours", () => {
    const result = calculateBatteryCapacity(1_200, 2, 12, 0.8, 0.9);
    expect(result.requiredWh).toBeCloseTo(3_333.3333, 3);
    expect(result.requiredAh).toBeCloseTo(277.7778, 3);
  });

  it("adds the chosen safety margin to continuous and surge inverter estimates", () => {
    expect(calculateInverter(800, 1_600, 25)).toEqual({ continuousWatts: 1_000, surgeWatts: 2_000 });
  });

  it("applies preliminary voltage and current allowances to controller checks", () => {
    const result = calculateChargeController({
      panelWatts: 400,
      batteryVoltage: 12,
      panelVoc: 40,
      panelIsc: 10,
      controllerMaxPvVoltage: 50,
      controllerMaxPvCurrent: 13,
      controllerType: "MPPT",
    });
    expect(result.correctedArrayVoc).toBe(50);
    expect(result.correctedArrayIsc).toBe(12.5);
    expect(result.voltageWithinEnteredLimit).toBe(true);
    expect(result.currentWithinEnteredLimit).toBe(true);
  });

  it("totals all entered system cost categories", () => {
    expect(calculateSystemCost({
      panels: 500,
      batteries: 800,
      inverter: 300,
      controller: 150,
      cablesAndProtection: 100,
      mounting: 200,
      installation: 0,
    })).toBe(2_050);
  });

  it("does not mark unentered component specifications as compatible", () => {
    const result = calculateSystemPlan({
      appliances: [{ name: "Lamp", watts: 10, hoursPerDay: 2 }],
      backupDays: 1,
      batteryVoltage: 12,
      peakSunHours: 4,
      efficiency: 0.8,
      startupSurgeWatts: 0,
      costs: { panels: 0, batteries: 0, inverter: 0, controller: 0, cablesAndProtection: 0, mounting: 0, installation: 0 },
    });
    expect(result.compatibilityChecks.every((check) => check.status === "not-entered")).toBe(true);
  });
});