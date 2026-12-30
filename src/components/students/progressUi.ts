export const scoreLabel = (score: number) =>
  score >= 90 ? 'Excellent' : score >= 75 ? 'Very good' : score >= 60 ? 'Good' : score >= 40 ? 'Keep practising' : 'Needs support';

export const scoreTone = (score: number) =>
  score >= 75 ? 'bg-primary/10 text-primary' : score >= 50 ? 'bg-accent/30 text-earth-brown' : 'bg-destructive/10 text-destructive';

export const attendanceTone: Record<string, string> = {
  present: 'bg-primary/10 text-primary',
  late: 'bg-accent/30 text-earth-brown',
  absent: 'bg-destructive/10 text-destructive',
};

/** For a day (2026-12-30) or a moment (2026-12-29T22:10:00Z), which is shown as the day it was here. */
export const formatDate = (iso: string) =>
  iso ? new Date(/^\d{4}-\d\d-\d\dT.+Z$/.test(iso) ? iso.replace(/\.\d+/, '') : `${iso.slice(0, 10)}T00:00:00`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
