import type { SystemPlanInputs, SystemPlanResult } from "@/lib/solar-calculations";

const LOCAL_STATE_KEY = "solar-learning-state-v1";
const PLAN_FALLBACK_KEY = "solar-system-plans-v1";
const DATABASE_NAME = "solar-panel-basic-knowledge";
const DATABASE_VERSION = 1;
const PLAN_STORE = "saved-plans";

export interface QuizRecord {
  selected: number;
  correct: boolean;
  answeredAt: number;
}

export interface SolarLocalState {
  completedLessons: string[];
  quizRecords: Record<string, QuizRecord>;
  incorrectQuizIds: string[];
  bookmarks: string[];
  theme: "light" | "dark";
}

export interface SavedSolarPlan {
  id: string;
  name: string;
  updatedAt: number;
  inputs: SystemPlanInputs;
  result: SystemPlanResult;
}

export const emptySolarLocalState: SolarLocalState = {
  completedLessons: [],
  quizRecords: {},
  incorrectQuizIds: [],
  bookmarks: [],
  theme: "light",
};

function getLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadSolarLocalState(): SolarLocalState {
  const storage = getLocalStorage();
  if (!storage) return emptySolarLocalState;
  try {
    const raw = storage.getItem(LOCAL_STATE_KEY);
    if (!raw) return emptySolarLocalState;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return emptySolarLocalState;
    const value = parsed as Partial<SolarLocalState>;
    return {
      completedLessons: Array.isArray(value.completedLessons) ? value.completedLessons.filter((item): item is string => typeof item === "string") : [],
      quizRecords: typeof value.quizRecords === "object" && value.quizRecords !== null ? value.quizRecords : {},
      incorrectQuizIds: Array.isArray(value.incorrectQuizIds) ? value.incorrectQuizIds.filter((item): item is string => typeof item === "string") : [],
      bookmarks: Array.isArray(value.bookmarks) ? value.bookmarks.filter((item): item is string => typeof item === "string") : [],
      theme: value.theme === "dark" ? "dark" : "light",
    };
  } catch {
    return emptySolarLocalState;
  }
}

export function saveSolarLocalState(state: SolarLocalState): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.setItem(LOCAL_STATE_KEY, JSON.stringify(state));
  } catch {
    // Keep the learning flow usable if this browser blocks local storage.
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB is not available in this browser."));
      return;
    }
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(PLAN_STORE)) {
        database.createObjectStore(PLAN_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open local plan storage."));
    request.onblocked = () => reject(new Error("Local plan storage is being updated in another tab."));
  });
}

function parseSavedPlans(raw: string | null): SavedSolarPlan[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter((plan): plan is SavedSolarPlan => {
      if (typeof plan !== "object" || plan === null) return false;
      const candidate = plan as Partial<SavedSolarPlan>;
      return typeof candidate.id === "string" && typeof candidate.name === "string" &&
        typeof candidate.updatedAt === "number" && typeof candidate.inputs === "object" &&
        candidate.inputs !== null && typeof candidate.result === "object" && candidate.result !== null;
    });
  } catch {
    return [];
  }
}

function writePlanFallback(plans: SavedSolarPlan[]): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.setItem(PLAN_FALLBACK_KEY, JSON.stringify(plans));
  } catch {
    // IndexedDB remains the primary plan store.
  }
}

function readPlanFallback(): SavedSolarPlan[] {
  const storage = getLocalStorage();
  if (!storage) return [];
  try {
    return parseSavedPlans(storage.getItem(PLAN_FALLBACK_KEY));
  } catch {
    return [];
  }
}

export async function loadSavedSolarPlans(): Promise<SavedSolarPlan[]> {
  try {
    const database = await openDatabase();
    const plans = await new Promise<SavedSolarPlan[]>((resolve, reject) => {
      const request = database.transaction(PLAN_STORE, "readonly").objectStore(PLAN_STORE).getAll();
      request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result as SavedSolarPlan[] : []);
      request.onerror = () => reject(request.error ?? new Error("Could not read local plans."));
    });
    database.close();
    return plans.sort((first, second) => second.updatedAt - first.updatedAt);
  } catch {
    return readPlanFallback().sort((first, second) => second.updatedAt - first.updatedAt);
  }
}

export async function saveSolarPlan(plan: SavedSolarPlan): Promise<void> {
  try {
    const database = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(PLAN_STORE, "readwrite");
      transaction.objectStore(PLAN_STORE).put(plan);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not save the plan."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Saving the plan was cancelled."));
    });
    database.close();
    const plans = await loadSavedSolarPlans();
    writePlanFallback([...plans.filter((item) => item.id !== plan.id), plan]);
  } catch {
    const plans = readPlanFallback().filter((item) => item.id !== plan.id);
    writePlanFallback([...plans, plan]);
  }
}

export async function deleteSolarPlan(id: string): Promise<void> {
  try {
    const database = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(PLAN_STORE, "readwrite");
      transaction.objectStore(PLAN_STORE).delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not delete the plan."));
    });
    database.close();
  } catch {
    // The local-storage fallback below still supports the current browser.
  }
  writePlanFallback(readPlanFallback().filter((plan) => plan.id !== id));
}

export async function importSolarPlans(raw: string): Promise<SavedSolarPlan[]> {
  const imported = parseSavedPlans(raw);
  if (imported.length === 0) throw new Error("The file does not contain any valid solar plans.");
  const existing = await loadSavedSolarPlans();
  const byId = new Map(existing.map((plan) => [plan.id, plan]));
  for (const plan of imported) byId.set(plan.id, plan);
  const combined = [...byId.values()].sort((first, second) => second.updatedAt - first.updatedAt);
  for (const plan of imported) await saveSolarPlan(plan);
  writePlanFallback(combined);
  return combined;
}