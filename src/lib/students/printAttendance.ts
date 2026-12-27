import type { Doc } from './firestore';
import type { Student } from './api';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The next `count` Saturdays, starting with the next upcoming one (Saturday School meets weekly). */
const nextSaturdays = (count: number) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(d);
    day.setDate(d.getDate() + i * 7);
    return day;
  });
};

/** Opens a landscape A4 attendance register: student names down one column, dates across the top. */
export function printAttendanceSheet(students: Doc<Student>[], days: number) {
  const active = students.filter((s) => s.data.active !== false);
  const byClass = new Map<string, Doc<Student>[]>();
  for (const s of active) {
    const key = s.data.className?.trim() || 'No class set';
    byClass.set(key, [...(byClass.get(key) ?? []), s]);
  }
  const classNames = [...byClass.keys()].sort((a, b) => a.localeCompare(b));

  const dates = nextSaturdays(days);
  const dayHeaders = dates
    .map((d) => `<th class="day">${d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</th>`)
    .join('');

  const tables = classNames
    .map((cls) => {
      const rows = (byClass.get(cls) ?? [])
        .sort((a, b) => a.data.firstName.localeCompare(b.data.firstName))
        .map(
          (s) =>
            `<tr><td class="name">${esc(s.data.firstName)} ${esc(s.data.lastName)}</td>${Array.from({ length: days }, () => '<td class="tick"></td>').join('')}</tr>`,
        )
        .join('');
      return `
        <h2>${esc(cls)}</h2>
        <table>
          <thead><tr><th class="name">Student</th>${dayHeaders}</tr></thead>
          <tbody>${rows}</tbody>
        </table>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Attendance register</title>
<style>
  @page { size: A4 landscape; margin: 10mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111; margin: 0; padding: 0; }
  header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 10px; }
  h1 { font-size: 18px; margin: 0; }
  h2 { font-size: 14px; margin: 14px 0 4px; page-break-after: avoid; }
  p.meta { font-size: 11px; color: #555; margin: 0; }
  table { width: 100%; border-collapse: collapse; page-break-inside: avoid; }
  th, td { border: 1px solid #999; padding: 4px 2px; font-size: 10px; text-align: center; }
  th.name, td.name { text-align: left; padding-left: 6px; white-space: nowrap; width: 1%; }
  th.day { min-width: 22px; white-space: nowrap; }
  td.tick { height: 22px; }
  .print-btn {
    display: inline-block; margin-top: 10px; padding: 8px 16px; font-size: 13px; font-weight: bold;
    color: #fff; background: #0b7a5c; border: none; border-radius: 999px; cursor: pointer;
  }
  @media print {
    .no-print { display: none !important; }
  }
</style>
</head>
<body>
  <header>
    <div>
      <h1>Attendance register</h1>
      <p class="meta">Oromo Resource Centre Inc · Tick the box when a student is present</p>
      <button class="print-btn no-print" onclick="window.print()">Print this sheet</button>
    </div>
    <p class="meta">Printed ${new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
  </header>
  ${tables || '<p>No active students yet.</p>'}
</body>
</html>`;

  const win = window.open('', '_blank');
  if (!win) {
    window.alert('Please allow pop-ups for this site, then try again.');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  // Offer to print right away; the on-page button is the reliable fallback
  // if the browser blocks an automatic print from a new window.
  setTimeout(() => { try { win.print(); } catch { /* the button still works */ } }, 300);
}
