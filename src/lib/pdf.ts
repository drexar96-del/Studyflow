import jsPDF from "jspdf";
import type { ScheduleSession, Subject } from "@/types/study";

export function exportSchedulePdf(sessions: ScheduleSession[], subjects: Subject[]) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("StudyFlow - Weekly Plan", 14, 18);

  let y = 30;
  sessions
    .filter((s) => s.type === "study")
    .slice(0, 30)
    .forEach((session) => {
      const subject = subjects.find((s) => s.id === session.subjectId);
      doc.setFontSize(11);
      doc.text(
        `Day ${session.dayIndex + 1} | ${session.start}-${session.end} | ${subject?.name ?? session.subjectName ?? "Study"}`,
        14,
        y
      );
      y += 7;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

  doc.save("studyflow-weekly-plan.pdf");
}
