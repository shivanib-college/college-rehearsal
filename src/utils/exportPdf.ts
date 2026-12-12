import { jsPDF } from 'jspdf';
import { RehearsalState } from '@/types/application';

export function exportApplicationPdf(state: RehearsalState, coreGpa: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  let y = 48;
  const left = 48;
  const maxWidth = 516;

  const addLine = (text: string, size = 10, bold = false, gap = 14) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      if (y > 730) {
        doc.addPage();
        y = 48;
      }
      doc.text(line, left, y);
      y += gap;
    }
  };

  addLine('MOCK COLLEGE APPLICATION REHEARSAL PACKET (ZERO-AI SANDBOX)', 14, true, 20);
  addLine(`Snapshot: ${state.snapshotLabel} | Grade: ${state.currentGrade} | Mode: ${state.targetMode}`, 10, false, 16);
  addLine(`Estimated Core Weighted GPA (4.0 scale): ${coreGpa}`, 10, true, 20);

  addLine('ACTIVITIES LIST (MAX 10 / 150-CHAR DESCRIPTION CAP)', 12, true, 16);
  const filledActivities = state.activities.filter((a) => a.role || a.organization || a.description);
  if (filledActivities.length === 0) {
    addLine('No activities entered yet.', 10, false, 14);
  } else {
    filledActivities.forEach((act, idx) => {
      addLine(`${idx + 1}. ${act.role || '(Role)'} — ${act.organization || '(Org)'} (${act.hoursPerWeek}h/wk, ${act.weeksPerYear} wks/yr)`, 10, true, 13);
      addLine(`   ${act.description.slice(0, 150) || '(No description)'}`, 10, false, 16);
    });
  }

  y += 6;
  addLine('HONORS & AWARDS (MAX 5)', 12, true, 16);
  if (state.honors.length === 0) {
    addLine('No honors entered yet.', 10, false, 14);
  } else {
    state.honors.forEach((h, idx) => {
      addLine(`${idx + 1}. ${h.title.slice(0, 100)} (${h.level}, ${h.gradeLevel})`, 10, false, 14);
    });
  }

  y += 8;
  addLine('PERSONAL STATEMENT DRAFT (650-WORD CAP)', 12, true, 16);
  addLine(state.personalEssay || '(Empty)', 10, false, 14);

  if (state.supplementEssay.trim()) {
    y += 8;
    addLine('SUPPLEMENTAL DRAFT', 12, true, 16);
    addLine(state.supplementEssay, 10, false, 14);
  }

  doc.save(`${state.snapshotLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-rehearsal.pdf`);
}
