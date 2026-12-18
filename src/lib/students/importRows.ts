// Turns rows pasted from a spreadsheet (tab- or comma-separated, first row =
// headings) into registrations. Matches the column names used by the site's
// registration emails, e.g. "Child First Name", "Parent Phone".
import type { Registration } from './api';

type Row = Omit<Registration, 'status' | 'submittedAt'>;

function splitLine(line: string, sep: string): string[] {
  if (sep === '\t') return line.split('\t').map((c) => c.trim());
  const out: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) { out.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

const FIELD_FOR: [RegExp, keyof Row][] = [
  [/emergency.*(phone|mobile|number)/, 'emergencyPhone'],
  [/emergency/, 'emergencyName'],
  [/(child.*first|^first)/, 'firstName'],
  [/(child.*last|^last|surname)/, 'lastName'],
  [/(birth|dob)/, 'dob'],
  [/(program|course|class)/, 'program'],
  [/(parent|guardian).*(email)|^e-?mail/, 'parentEmail'],
  [/(parent|guardian).*(phone|mobile)|^(phone|mobile)/, 'parentPhone'],
  [/(parent|guardian)/, 'parentName'],
  [/(medical|allerg)/, 'medical'],
  [/(note|additional)/, 'notes'],
];

export function parsePastedRows(text: string): { rows: Row[]; unknownHeadings: string[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { rows: [], unknownHeadings: [] };
  const sep = lines[0].includes('\t') ? '\t' : ',';
  const headings = splitLine(lines[0], sep);
  const unknownHeadings: string[] = [];
  const map = headings.map((h) => {
    const key = h.toLowerCase().trim();
    const hit = FIELD_FOR.find(([re]) => re.test(key));
    if (!hit) unknownHeadings.push(h);
    return hit?.[1];
  });
  const rows = lines.slice(1).map((line) => {
    const cells = splitLine(line, sep);
    const r: Row = {
      firstName: '', lastName: '', dob: '', program: '', parentName: '', parentPhone: '',
      parentEmail: '', emergencyName: '', emergencyPhone: '', medical: '', notes: '', source: 'import',
    };
    map.forEach((field, i) => {
      const v = (cells[i] ?? '').trim();
      if (field && v && v !== 'N/A' && !r[field]) (r as Record<string, string>)[field] = v;
    });
    return r;
  });
  return { rows: rows.filter((r) => r.firstName || r.lastName), unknownHeadings };
}

export const personKey = (r: { firstName: string; lastName: string; parentPhone: string }) =>
  [r.firstName, r.lastName, r.parentPhone.replace(/\D/g, '').slice(-9)]
    .map((s) => s.toLowerCase().replace(/\s+/g, ''))
    .join('|');
