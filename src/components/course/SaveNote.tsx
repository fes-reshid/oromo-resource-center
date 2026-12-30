import { CheckCircle2, CloudOff, CloudUpload, Smartphone, type LucideIcon } from 'lucide-react';
import { useAccount, type Saving } from '@/lib/course/account';

const NOTES: Record<Saving, { icon: LucideIcon; short: string; long: string }> = {
  saved: { icon: CheckCircle2, short: 'Saved to your account', long: 'Your stars and badges are saved to your account. Sign in on any phone or computer, and they are there.' },
  saving: { icon: CloudUpload, short: 'Saving to your account…', long: 'Your stars and badges are saved to your account. Sign in on any phone or computer, and they are there.' },
  waiting: { icon: CloudOff, short: 'Safe on this device. We keep trying to save it to your account.', long: 'Your stars and badges are safe on this device. They go to your account when the internet works again.' },
  device: { icon: Smartphone, short: 'Saved on this device only', long: 'Your stars and badges are saved on this device only.' },
};

/** Says whether what the student has done is in their account. */
export const SaveNote = () => {
  const { icon: Icon, short } = NOTES[useAccount().state];
  return <p role="status" className="mt-3 flex items-center justify-center gap-1.5 px-4 text-center text-sm font-semibold text-emerald-900"><Icon aria-hidden className="h-4 w-4 shrink-0 text-emerald-700" />{short}</p>;
};

/** The same in a whole sentence, for the end of a page. */
export const SaveText = () => <>{NOTES[useAccount().state].long}</>;
