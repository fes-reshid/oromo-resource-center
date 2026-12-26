import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { submitToWeb3Forms } from '@/lib/web3forms';
import { logSubmissionToSheet } from '@/lib/sheetsLog';
import { submitRegistration } from '@/lib/students/api';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { DOB_PATTERN, DOB_PLACEHOLDER, formatDob } from '@/lib/dob';

/*
 * Workshop registration (/enrollment?event=workshop).
 * Styled like the "Step 1: Registration" slide in /present1.
 * Same fields, same email copy and same registrations-sheet row as before.
 */

const steps = [
  { n: 1, c: '#0f9d76', t: 'Open the form', s: 'You are on it now' },
  { n: 2, c: '#3b82f6', t: 'Fill in the details', s: 'Child, parent, emergency contact and any medical notes' },
  { n: 3, c: '#f08a24', t: 'Agree and send', s: 'The form goes straight to the centre' },
  { n: 4, c: '#7c5cff', t: 'The centre makes a login', s: 'Each child gets their own username and first password' },
];

const fredoka = { fontFamily: 'Fredoka, Nunito, sans-serif' };
const inputCls =
  'w-full h-12 rounded-xl border-2 border-[#e5e9f2] bg-white px-3 text-[17px] text-[#14213d] outline-none focus:border-[#7c3aed] transition-colors';
const labelCls = 'block text-[15px] font-extrabold text-[#4a5568] mb-1';

const Field = ({ id, label, children }: { id: string; label: string; children: React.ReactNode }) => (
  <div>
    <label htmlFor={id} className={labelCls}>{label}</label>
    {children}
  </div>
);

const WorkshopRegistration = () => {
  const [agreed, setAgreed] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentName, setSentName] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!agreed) {
      setError('Please tick "I agree to the terms" before sending.');
      return;
    }
    setSending(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    try {
      const childFirstName = formData.get('childFirstName') as string;
      const childLastName = formData.get('childLastName') as string;
      const childName = `${childFirstName} ${childLastName}`;
      const fields = {
        'Child First Name': childFirstName,
        'Child Last Name': childLastName,
        'Child Date of Birth': (formData.get('childDob') as string) || 'N/A',
        'Parent/Guardian Name': formData.get('parentName') as string,
        'Parent Email': formData.get('parentEmail') as string,
        'Parent Phone': formData.get('parentPhone') as string,
        'Emergency Contact Name': (formData.get('emergencyName') as string) || 'N/A',
        'Emergency Contact Phone': (formData.get('emergencyPhone') as string) || 'N/A',
        'Medical/Allergy Information': (formData.get('medical') as string) || 'N/A',
        'Terms & Conditions Agreed': 'Yes',
        'Additional Notes': (formData.get('notes') as string) || 'N/A',
      };
      await submitToWeb3Forms(`New Islamic Workshop registration for ${childName}`, fields);
      // Also put the child straight into the student portal's Registrations,
      // waiting for a login. Best effort: the email above is the record.
      const val = (k: string) => String(formData.get(k) ?? '').trim();
      await submitRegistration({
        firstName: childFirstName.trim(),
        lastName: childLastName.trim(),
        dob: val('childDob'),
        program: 'Special One-Month Islamic Workshop',
        parentName: val('parentName'),
        parentPhone: val('parentPhone'),
        parentEmail: val('parentEmail'),
        emergencyName: val('emergencyName'),
        emergencyPhone: val('emergencyPhone'),
        medical: val('medical').slice(0, 1000),
        notes: val('notes').slice(0, 1000),
      }).catch(() => undefined);
      await logSubmissionToSheet('Islamic Workshop Registration', fields);
      form.reset();
      setAgreed(false);
      setSentName(childFirstName);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Error submitting workshop registration:', err);
      setError('Sorry, the form did not send. Please check your internet and try again, or call the centre.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: '#fffdf6', fontFamily: 'Nunito, system-ui, sans-serif' }}>
      <Header />

      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#0f1f45,#1d3b78)' }}>
        <div className="container mx-auto px-4 max-w-6xl py-10 md:py-14 text-white">
          <Link to="/events" className="inline-flex items-center gap-2 text-white/80 hover:text-white text-sm mb-6">
            <ArrowLeft className="h-4 w-4" /> Back to Events
          </Link>
          <p className="text-[#f2c46d] text-lg md:text-xl font-semibold" style={fredoka}>Step 1 · Registration</p>
          <h1 className="text-3xl md:text-5xl font-bold mt-1" style={fredoka}>Special One-Month Islamic Workshop</h1>
          <p className="text-white/85 text-lg md:text-xl mt-3 max-w-2xl">Parents register each child online. The form goes straight to the centre.</p>
          <span className="inline-block mt-5 rounded-full px-4 py-1 text-sm md:text-base font-extrabold" style={{ background: '#fff3d6', color: '#8a5a00' }}>
            Registration: now – 24 December · places are limited
          </span>
        </div>
      </section>

      <section className="py-10 md:py-16">
        <div className="container mx-auto px-4 max-w-6xl grid gap-10 lg:grid-cols-[1fr_minmax(0,520px)] items-start">
          {/* steps, as on the slide */}
          <div className="order-2 lg:order-1">
            <h2 className="text-2xl md:text-4xl font-semibold text-[#14213d]" style={fredoka}>Parents register their child online</h2>
            <div className="flex flex-col gap-5 mt-6">
              {steps.map((s) => (
                <div key={s.n} className="flex gap-4 items-center">
                  <div className="w-14 h-14 rounded-full grid place-items-center text-white text-2xl font-bold flex-none" style={{ background: s.c, ...fredoka }}>{s.n}</div>
                  <p className="text-lg md:text-xl leading-snug text-[#14213d]">
                    <b className="block text-xl md:text-2xl font-semibold" style={fredoka}>{s.t}</b>
                    <span className="text-[#4a5568]">{s.s}</span>
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[#4a5568]">Registering more than one child? Send one form for each child.</p>
          </div>

          {/* the form, as on the slide's phone */}
          <div className="order-1 lg:order-2">
            <div className="relative rounded-[32px] bg-[#f7f8fc] overflow-hidden" style={{ boxShadow: '0 0 0 12px #111b33, 0 30px 60px rgba(15,31,69,.35)' }}>
              <div className="h-16 flex items-center justify-center text-white text-xl font-semibold" style={{ background: 'linear-gradient(90deg,#4338ca,#7c3aed,#c026d3)', ...fredoka }}>
                Workshop registration
              </div>

              <form onSubmit={handleSubmit} className="p-5 md:p-6 flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <Field id="childFirstName" label="Child’s first name *"><input id="childFirstName" name="childFirstName" required className={inputCls} /></Field>
                  <Field id="childLastName" label="Last name *"><input id="childLastName" name="childLastName" required className={inputCls} /></Field>
                </div>
                <Field id="childDob" label="Date of birth">
                  <input
                    id="childDob"
                    name="childDob"
                    inputMode="numeric"
                    autoComplete="bday"
                    placeholder={DOB_PLACEHOLDER}
                    pattern={DOB_PATTERN}
                    maxLength={10}
                    className={inputCls}
                    onChange={(e) => { e.target.value = formatDob(e.target.value); }}
                  />
                </Field>
                <Field id="parentName" label="Parent’s name *"><input id="parentName" name="parentName" required className={inputCls} /></Field>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field id="parentPhone" label="Phone *"><input id="parentPhone" name="parentPhone" type="tel" required className={inputCls} /></Field>
                  <Field id="parentEmail" label="Student email or parent email *"><input id="parentEmail" name="parentEmail" type="email" required className={inputCls} /></Field>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field id="emergencyName" label="Emergency contact"><input id="emergencyName" name="emergencyName" className={inputCls} /></Field>
                  <Field id="emergencyPhone" label="Emergency phone"><input id="emergencyPhone" name="emergencyPhone" type="tel" className={inputCls} /></Field>
                </div>
                <Field id="medical" label="Medical notes"><textarea id="medical" name="medical" rows={2} placeholder="Allergies or medical conditions, or None" className={`${inputCls} h-auto py-2`} /></Field>
                <Field id="notes" label="Anything else"><textarea id="notes" name="notes" rows={2} className={`${inputCls} h-auto py-2`} /></Field>

                <label className="flex gap-3 items-center text-[15px] font-bold text-[#14213d] cursor-pointer mt-1">
                  <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="sr-only peer" />
                  <span className={`w-6 h-6 rounded-[7px] border-2 grid place-items-center flex-none transition-colors ${agreed ? 'bg-[#0f9d76] border-[#0f9d76]' : 'bg-white border-[#cfd6e4]'} peer-focus-visible:ring-2 peer-focus-visible:ring-[#7c3aed]`}>
                    {agreed && <Check className="h-4 w-4 text-white" strokeWidth={3} />}
                  </span>
                  <span>I agree to the <Link to="/terms" target="_blank" className="underline text-[#0b7a5c]">terms</Link></span>
                </label>

                {error && <p className="text-sm font-bold text-[#c53030]" role="alert">{error}</p>}

                <button type="submit" disabled={sending} className="h-[52px] rounded-full bg-[#0f9d76] text-white font-extrabold text-[19px] mt-1 shadow-[0_5px_0_#0b7a5c] active:translate-y-1 active:shadow-[0_1px_0_#0b7a5c] disabled:opacity-70 transition">
                  {sending ? 'Sending…' : 'Send registration'}
                </button>
                <p className="text-center text-sm text-[#4a5568]">The centre will be in touch with your child’s login.</p>
              </form>

              {sentName !== null && (
                <div className="absolute inset-0 bg-white/[.97] flex flex-col items-center justify-center text-center p-8 gap-4" role="status">
                  <div className="w-28 h-28 rounded-full bg-[#0f9d76] grid place-items-center">
                    <Check className="h-14 w-14 text-white" strokeWidth={3} />
                  </div>
                  <p className="text-2xl font-bold text-[#14213d]" style={fredoka}>Sent to the centre</p>
                  <p className="text-lg text-[#4a5568]">Thank you. {sentName ? `${sentName}’s` : 'Your child’s'} registration has reached the Oromo Resource Centre. The centre will be in touch with your child’s login.</p>
                  <button type="button" onClick={() => setSentName(null)} className="rounded-full border-2 border-[#e5e9f2] bg-white px-6 py-2 text-lg font-extrabold text-[#14213d] shadow-[0_5px_0_#cfd6e4]">
                    Register another child
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default WorkshopRegistration;
