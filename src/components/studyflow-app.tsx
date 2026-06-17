"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Flame,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  Trash2
} from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RangeField } from "@/components/ui/range-field";
import { exportSchedulePdf } from "@/lib/pdf";
import { generateWeeklySchedule } from "@/lib/schedule-generator";
import { updateStreak } from "@/lib/streak";
import { t } from "@/lib/i18n";
import { defaultData, loadData, resetData, saveData } from "@/lib/storage";
import type { AppData, Subject } from "@/types/study";

const colors = ["#38bdf8", "#34d399", "#f59e0b", "#f472b6", "#a78bfa", "#22d3ee"];
const dayNamesAr = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
const dayNamesEn = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

function randomId() {
  return Math.random().toString(36).slice(2, 10);
}

function daysUntil(dateStr: string) {
  return Math.max(0, Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
}

export default function StudyFlowApp() {
  const [data, setData] = useState<AppData>(defaultData);
  const [newSubject, setNewSubject] = useState({ name: "", examDate: "", difficulty: 3, priority: 3 });
  const [mounted, setMounted] = useState(false);
  const copy = t(data.settings.locale);
  const isAr = data.settings.locale === "ar";
  const { setTheme, theme } = useTheme();

  useEffect(() => {
    setData(loadData());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) saveData(data);
  }, [data, mounted]);

  const todayTasks = useMemo(() => {
    const idx = new Date().getDay();
    const mapToSatFirst = (idx + 1) % 7;
    return data.schedule.filter((s) => s.dayIndex === mapToSatFirst && s.type === "study");
  }, [data.schedule]);

  const completedToday = todayTasks.filter((task) => task.done).length;
  const progress = todayTasks.length ? Math.round((completedToday / todayTasks.length) * 100) : 0;

  const upcomingExams = [...data.subjects]
    .sort((a, b) => +new Date(a.examDate) - +new Date(b.examDate))
    .slice(0, 4);

  const addSubject = () => {
    if (!newSubject.name.trim() || !newSubject.examDate) return;
    const subject: Subject = {
      id: randomId(),
      name: newSubject.name.trim(),
      examDate: newSubject.examDate,
      difficulty: newSubject.difficulty as 1 | 2 | 3 | 4 | 5,
      priority: newSubject.priority as 1 | 2 | 3 | 4 | 5,
      color: colors[data.subjects.length % colors.length]
    };
    setData((prev) => ({ ...prev, subjects: [...prev.subjects, subject] }));
    setNewSubject({ name: "", examDate: "", difficulty: 3, priority: 3 });
  };

  const removeSubject = (id: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
      schedule: prev.schedule.filter((s) => s.subjectId !== id)
    }));
  };

  const generate = () => {
    if (!data.subjects.length) return;
    const schedule = generateWeeklySchedule(data.subjects, data.settings);
    setData((prev) => ({ ...prev, schedule }));
  };

  const handleReset = () => {
    if (!window.confirm(copy.resetConfirm)) return;
    resetData();
    setData(defaultData);
    setNewSubject({ name: "", examDate: "", difficulty: 3, priority: 3 });
  };

  const toggleDone = (id: string) => {
    const schedule = data.schedule.map((session) =>
      session.id === id ? { ...session, done: !session.done } : session
    );
    const toggled = schedule.find((s) => s.id === id);
    const streak =
      toggled?.done && !data.schedule.find((s) => s.id === id)?.done
        ? updateStreak(data.streak.lastCompletedDate, data.streak.current, data.streak.longest)
        : data.streak;
    setData((prev) => ({ ...prev, schedule, streak }));
  };

  const dayNames = isAr ? dayNamesAr : dayNamesEn;
  const difficultyLabels = [...copy.difficultyLabels];
  const priorityLabels = [...copy.priorityLabels];

  if (!mounted) return null;

  return (
    <div
      className="mx-auto min-h-screen max-w-6xl space-y-5 p-4 pb-10 md:space-y-6 md:p-6"
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Header */}
      <header className="glass-card flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <BookOpen className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold md:text-2xl">
              {copy.title} <span className="text-muted-foreground">· {copy.titleEn}</span>
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">{copy.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            className="bg-muted/60 text-foreground hover:bg-muted"
            onClick={() =>
              setData((prev) => ({
                ...prev,
                settings: { ...prev.settings, locale: prev.settings.locale === "ar" ? "en" : "ar" }
              }))
            }
          >
            {isAr ? "English" : "العربية"}
          </Button>
          <Button
            variant="ghost"
            className="bg-muted/60 text-foreground hover:bg-muted"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            className="border border-red-300/50 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50"
            onClick={handleReset}
          >
            <RefreshCw className="h-4 w-4" />
            {copy.reset}
          </Button>
        </div>
      </header>

      <section className="grid gap-5 lg:grid-cols-5">
        {/* Onboarding */}
        <Card className="glass-card space-y-4 p-5 lg:col-span-2">
          <div>
            <h2 className="text-lg font-semibold">{copy.onboarding}</h2>
            <p className="text-xs text-muted-foreground">{copy.onboardingHint}</p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label hint={copy.subjectNameHint}>{copy.subjectName}</Label>
              <Input
                placeholder={copy.subjectNameHint}
                value={newSubject.name}
                onChange={(e) => setNewSubject((s) => ({ ...s, name: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label>{copy.examDate}</Label>
              <Input
                type="date"
                value={newSubject.examDate}
                onChange={(e) => setNewSubject((s) => ({ ...s, examDate: e.target.value }))}
              />
            </div>

            <RangeField
              label={copy.difficulty}
              hint={copy.difficultyHint}
              value={newSubject.difficulty}
              min={1}
              max={5}
              labels={difficultyLabels}
              onChange={(v) => setNewSubject((s) => ({ ...s, difficulty: v }))}
            />

            <RangeField
              label={copy.priority}
              hint={copy.priorityHint}
              value={newSubject.priority}
              min={1}
              max={5}
              labels={priorityLabels}
              onChange={(v) => setNewSubject((s) => ({ ...s, priority: v }))}
            />

            <RangeField
              label={copy.dailyHours}
              hint={copy.dailyHoursHint}
              value={data.settings.availableHoursPerDay}
              min={2}
              max={10}
              suffix={copy.hoursSuffix}
              onChange={(v) =>
                setData((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, availableHoursPerDay: v }
                }))
              }
            />
          </div>

          <Button className="w-full gap-2" onClick={addSubject}>
            <Plus className="h-4 w-4" />
            {copy.addSubject}
          </Button>

          {/* Subject list */}
          {data.subjects.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                {data.subjects.length} {copy.subjectsCount}
              </p>
              {data.subjects.map((subject) => (
                <div
                  key={subject.id}
                  className="flex items-center justify-between rounded-xl border p-2.5"
                  style={{ borderColor: `${subject.color}55` }}
                >
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: subject.color }} />
                    <div>
                      <p className="text-sm font-medium">{subject.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {subject.examDate} · {daysUntil(subject.examDate)} {copy.daysLeft}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeSubject(subject.id)}
                    className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
                    aria-label={copy.deleteSubject}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
              {copy.noSubjects}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Button className="gap-2" onClick={generate} disabled={!data.subjects.length}>
              <Calendar className="h-4 w-4" />
              {copy.generate}
            </Button>
            <Button
              className="gap-2 bg-muted text-foreground hover:opacity-90"
              onClick={() => exportSchedulePdf(data.schedule, data.subjects)}
              disabled={!data.schedule.length}
            >
              {copy.export}
            </Button>
          </div>
        </Card>

        {/* Dashboard */}
        <Card className="glass-card space-y-4 p-5 lg:col-span-3">
          <h2 className="text-lg font-semibold">{copy.dashboard}</h2>

          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard
              icon={<BookOpen className="h-4 w-4 text-sky-500" />}
              label={copy.todayTasks}
              value={todayTasks.length}
            />
            <StatCard
              icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />}
              label={copy.completed}
              value={`${completedToday} (${progress}%)`}
            />
            <StatCard
              icon={<Flame className="h-4 w-4 text-orange-500" />}
              label={copy.streak}
              value={`${data.streak.current} / ${data.streak.longest}`}
            />
          </div>

          {todayTasks.length > 0 && (
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <div>
            <p className="mb-2 text-sm font-medium">{copy.upcomingExams}</p>
            {upcomingExams.length ? (
              <div className="space-y-2">
                {upcomingExams.map((subject) => (
                  <div
                    key={subject.id}
                    className="flex items-center justify-between rounded-xl border p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: subject.color }} />
                      <span className="text-sm font-medium">{subject.name}</span>
                    </div>
                    <div className="text-left text-xs text-muted-foreground">
                      <p>{subject.examDate}</p>
                      <p className="font-semibold text-primary">
                        {daysUntil(subject.examDate)} {copy.daysLeft}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{copy.noSubjects}</p>
            )}
          </div>
        </Card>
      </section>

      {/* Schedule views */}
      <section className="grid gap-5 lg:grid-cols-2">
        <Card className="glass-card space-y-4 p-5">
          <h2 className="text-lg font-semibold">{copy.weekly}</h2>
          {data.schedule.length ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {dayNames.map((day, idx) => (
                <div key={day} className="rounded-xl border bg-muted/30 p-2.5">
                  <p className="mb-2 text-xs font-bold text-primary">{day}</p>
                  <div className="space-y-1">
                    {data.schedule
                      .filter((s) => s.dayIndex === idx && s.type === "study")
                      .slice(0, 4)
                      .map((session) => (
                        <button
                          key={session.id}
                          onClick={() => toggleDone(session.id)}
                          className="w-full rounded-lg px-2 py-1.5 text-start text-[11px] font-medium text-slate-900 transition hover:scale-[1.02]"
                          style={{
                            backgroundColor: session.color || "#bae6fd",
                            opacity: session.done ? 0.45 : 1
                          }}
                        >
                          {session.start} {session.subjectName}
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              {copy.noSchedule}
            </p>
          )}
        </Card>

        <Card className="glass-card space-y-4 p-5">
          <h2 className="text-lg font-semibold">{copy.daily}</h2>
          {todayTasks.length ? (
            <div className="space-y-2">
              {todayTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between rounded-xl border p-3 transition hover:bg-muted/30"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-8 w-1 rounded-full"
                      style={{ backgroundColor: task.color || "#38bdf8" }}
                    />
                    <div>
                      <p className={`text-sm font-medium ${task.done ? "line-through opacity-60" : ""}`}>
                        {task.subjectName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {task.start} – {task.end}
                      </p>
                    </div>
                  </div>
                  <Button
                    className={`h-8 text-xs ${task.done ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : ""}`}
                    onClick={() => toggleDone(task.id)}
                  >
                    {task.done ? copy.done : copy.markDone}
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              {copy.noTasksToday}
            </p>
          )}
        </Card>
      </section>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-xl border bg-muted/30 p-3">
      <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p className="text-lg font-bold">{value}</p>
    </div>
  );
}
