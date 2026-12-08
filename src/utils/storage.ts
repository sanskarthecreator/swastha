import { AuditMode, LanguageCode, ScanResult, UserProfile, VitalEntry } from "../types";

const KEYS = {
  USER: "swastha_user_v2",
  RESULTS: "swastha_results_v2",
  VITALS: "swastha_vitals_v2",
  PREFS: "swastha_prefs_v2",
};

export interface AppPreferences {
  lang: LanguageCode;
  darkMode: boolean;
  defaultAuditMode: AuditMode;
}

const DEFAULT_PREFS: AppPreferences = {
  lang: "EN",
  darkMode: false,
  defaultAuditMode: "fast",
};

const DEFAULT_VITALS: VitalEntry[] = [
  {
    id: "v-glucose",
    type: "glucose",
    label: "Blood Glucose",
    value: "108",
    unit: "mg/dL",
    status: "Normal",
    recordedAt: new Date().toISOString(),
  },
  {
    id: "v-bp",
    type: "bp",
    label: "Blood Pressure",
    value: "120/78",
    unit: "mmHg",
    status: "Optimal",
    recordedAt: new Date().toISOString(),
  },
  {
    id: "v-weight",
    type: "weight",
    label: "Body Weight",
    value: "71",
    unit: "kg",
    status: "Normal",
    recordedAt: new Date().toISOString(),
  },
  {
    id: "v-steps",
    type: "steps",
    label: "Daily Steps",
    value: "8,430",
    unit: "steps",
    status: "Optimal",
    recordedAt: new Date().toISOString(),
  },
];

export function loadUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEYS.USER);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function saveUser(user: UserProfile | null) {
  try {
    if (!user) {
      localStorage.removeItem(KEYS.USER);
    } else {
      localStorage.setItem(KEYS.USER, JSON.stringify(user));
    }
  } catch (err) {
    console.warn("Unable to persist user profile:", err);
  }
}

export function loadResults(): ScanResult[] {
  try {
    const raw = localStorage.getItem(KEYS.RESULTS);
    return raw ? (JSON.parse(raw) as ScanResult[]) : [];
  } catch {
    return [];
  }
}

export function saveResults(results: ScanResult[]) {
  try {
    // Keep up to 25 scans; if storage quota is tight, trim oldest images gracefully
    const capped = results.slice(0, 25);
    localStorage.setItem(KEYS.RESULTS, JSON.stringify(capped));
  } catch {
    try {
      // Fallback: strip secondaryImage and keep recent 10 scans
      const compact = results.slice(0, 10).map((r) => ({ ...r, secondaryImage: undefined }));
      localStorage.setItem(KEYS.RESULTS, JSON.stringify(compact));
    } catch (err) {
      console.warn("Storage quota exceeded while saving scan history:", err);
    }
  }
}

export function loadVitals(): VitalEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.VITALS);
    return raw ? (JSON.parse(raw) as VitalEntry[]) : DEFAULT_VITALS;
  } catch {
    return DEFAULT_VITALS;
  }
}

export function saveVitals(vitals: VitalEntry[]) {
  try {
    localStorage.setItem(KEYS.VITALS, JSON.stringify(vitals));
  } catch (err) {
    console.warn("Unable to persist vitals:", err);
  }
}

export function loadPreferences(): AppPreferences {
  try {
    const raw = localStorage.getItem(KEYS.PREFS);
    return raw ? { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<AppPreferences>) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: AppPreferences) {
  try {
    localStorage.setItem(KEYS.PREFS, JSON.stringify(prefs));
  } catch (err) {
    console.warn("Unable to persist preferences:", err);
  }
}

export function calculateSafeStreak(results: ScanResult[]): number {
  if (results.length === 0) return 0;
  const uniqueDays = new Set(
    results.map((r) => new Date(r.timestamp).toISOString().slice(0, 10))
  );
  return uniqueDays.size;
}

export function compressImageDataUrl(
  dataUrl: string,
  maxDimension: number = 1400,
  quality: number = 0.84
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width <= maxDimension && height <= maxDimension) {
        resolve(dataUrl);
        return;
      }
      if (width > height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
