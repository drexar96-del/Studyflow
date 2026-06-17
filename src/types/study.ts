export type Locale = "ar" | "en";

export type Subject = {
  id: string;
  name: string;
  examDate: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  priority: 1 | 2 | 3 | 4 | 5;
  color: string;
};

export type PrayerTimes = {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
};

export type StudyPreference = "after_fajr" | "morning" | "afternoon" | "after_maghrib" | "evening";

export type UserSettings = {
  locale: Locale;
  weekStartsOn: "saturday" | "sunday";
  availableHoursPerDay: number;
  preferredWindows: StudyPreference[];
  prayerTimes: PrayerTimes;
};

export type SessionType = "study" | "break" | "prayer" | "buffer";

export type ScheduleSession = {
  id: string;
  dayIndex: number;
  start: string;
  end: string;
  type: SessionType;
  subjectId?: string;
  subjectName?: string;
  color?: string;
  done?: boolean;
};

export type AppData = {
  settings: UserSettings;
  subjects: Subject[];
  schedule: ScheduleSession[];
  streak: {
    current: number;
    longest: number;
    lastCompletedDate: string | null;
  };
};
