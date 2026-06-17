import { type AppData } from "@/types/study";

const STORAGE_KEY = "studyflow.v1";

export const defaultData: AppData = {
  settings: {
    locale: "ar",
    weekStartsOn: "saturday",
    availableHoursPerDay: 4,
    preferredWindows: ["after_fajr", "evening"],
    prayerTimes: {
      fajr: "05:00",
      dhuhr: "12:15",
      asr: "15:45",
      maghrib: "18:35",
      isha: "20:00"
    }
  },
  subjects: [],
  schedule: [],
  streak: {
    current: 0,
    longest: 0,
    lastCompletedDate: null
  }
};

export function loadData(): AppData {
  if (typeof window === "undefined") return defaultData;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultData;
  try {
    return { ...defaultData, ...JSON.parse(raw) } as AppData;
  } catch {
    return defaultData;
  }
}

export function saveData(data: AppData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function resetData(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
