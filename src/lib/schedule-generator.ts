import type { ScheduleSession, Subject, UserSettings } from "@/types/study";

const PRAYER_DURATION_MINUTES = 20;
const STUDY_BLOCK_MINUTES = 50;
const BREAK_MINUTES = 10;

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function toTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (totalMinutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

function scoreSubject(subject: Subject): number {
  const daysToExam = Math.max(1, Math.ceil((new Date(subject.examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
  const urgency = 1 / daysToExam;
  return subject.priority * 1.3 + subject.difficulty * 1.1 + urgency * 30;
}

export function generateWeeklySchedule(subjects: Subject[], settings: UserSettings): ScheduleSession[] {
  const sessions: ScheduleSession[] = [];
  const weightedSubjects = [...subjects].sort((a, b) => scoreSubject(b) - scoreSubject(a));

  const prayers = Object.values(settings.prayerTimes).map(toMinutes).sort((a, b) => a - b);
  const dailyStudyMinutes = settings.availableHoursPerDay * 60;

  for (let day = 0; day < 7; day += 1) {
    prayers.forEach((prayerStart, prayerIndex) => {
      sessions.push({
        id: `prayer-${day}-${prayerIndex}`,
        dayIndex: day,
        start: toTime(prayerStart),
        end: toTime(prayerStart + PRAYER_DURATION_MINUTES),
        type: "prayer"
      });
    });

    let cursor = toMinutes("07:00");
    const endOfDay = toMinutes("22:00");
    let consumed = 0;
    let subjectPointer = day % Math.max(1, weightedSubjects.length);

    while (cursor + STUDY_BLOCK_MINUTES <= endOfDay && consumed + STUDY_BLOCK_MINUTES <= dailyStudyMinutes) {
      const isBlockedByPrayer = prayers.some((p) => cursor >= p - 15 && cursor < p + PRAYER_DURATION_MINUTES);
      if (isBlockedByPrayer) {
        cursor += 30;
        continue;
      }

      const subject = weightedSubjects[subjectPointer % Math.max(1, weightedSubjects.length)];
      if (!subject) break;

      sessions.push({
        id: `study-${day}-${cursor}`,
        dayIndex: day,
        start: toTime(cursor),
        end: toTime(cursor + STUDY_BLOCK_MINUTES),
        type: "study",
        subjectId: subject.id,
        subjectName: subject.name,
        color: subject.color,
        done: false
      });

      sessions.push({
        id: `break-${day}-${cursor}`,
        dayIndex: day,
        start: toTime(cursor + STUDY_BLOCK_MINUTES),
        end: toTime(cursor + STUDY_BLOCK_MINUTES + BREAK_MINUTES),
        type: "break"
      });

      subjectPointer += 1;
      consumed += STUDY_BLOCK_MINUTES;
      cursor += STUDY_BLOCK_MINUTES + BREAK_MINUTES;
    }

    sessions.push({
      id: `buffer-${day}`,
      dayIndex: day,
      start: "20:30",
      end: "21:30",
      type: "buffer"
    });
  }

  return sessions.sort((a, b) => a.dayIndex - b.dayIndex || toMinutes(a.start) - toMinutes(b.start));
}
