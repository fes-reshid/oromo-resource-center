import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { submitRegistration } from '@/lib/students/api';
import { submitToWeb3Forms } from '@/lib/web3forms';
import { logSubmissionToSheet } from '@/lib/sheetsLog';
import { DOB_PATTERN, DOB_PLACEHOLDER, formatDob } from '@/lib/dob';

export const PROGRAMS = [
  'Special One-Month Islamic Workshop',
  'Saturday School',
];

const Field = ({ id, label, children }: { id: string; label: string; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <Label htmlFor={id}>{label}</Label>
    {children}
  </div>
);

const RegisterForm = () => {
  const [program, setProgram] = useState(PROGRAMS[0]);
  const [dob, setDob] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [doneFor, setDoneFor] = useState('');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!agreed) return;
    setBusy(true);
    setError('');
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    const reg = {
      firstName: get('firstName'),
      lastName: get('lastName'),
      dob: get('dob'),
      program,
      parentName: get('parentName'),
      parentPhone: get('parentPhone'),
      parentEmail: get('parentEmail'),
      emergencyName: get('emergencyName'),
      emergencyPhone: get('emergencyPhone'),
      medical: get('medical'),
      notes: get('notes'),
    };
    try {
      await submitRegistration(reg);
      // Keep the usual email + sheet copy the centre already relies on.
      const fields = {
        'Child First Name': reg.firstName,
        'Child Last Name': reg.lastName,
        'Child Date of Birth': reg.dob || 'N/A',
        Program: reg.program,
        'Parent/Guardian Name': reg.parentName,
        'Parent Email': reg.parentEmail,
        'Parent Phone': reg.parentPhone,
        'Emergency Contact Name': reg.emergencyName || 'N/A',
        'Emergency Contact Phone': reg.emergencyPhone || 'N/A',
        'Medical/Allergy Information': reg.medical || 'N/A',
        'Terms & Conditions Agreed': 'Yes',
        'Additional Notes': reg.notes || 'N/A',
      };
      await submitToWeb3Forms(`New student registration for ${reg.firstName} ${reg.lastName}`, fields).catch(() => undefined);
      await logSubmissionToSheet('Student Portal Registration', fields);
      setDoneFor(reg.firstName);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (doneFor) {
    return (
      <Card className="border-0 shadow-xl">
        <CardContent className="py-16 text-center space-y-4">
          <CheckCircle2 className="h-16 w-16 text-primary mx-auto" />
          <h3 className="text-2xl font-bold">Thank you, {doneFor} is registered</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            The centre will check the details and give you a username and first password to sign in.
          </p>
          <Button variant="outline" onClick={() => { setDoneFor(''); setDob(''); }}>Register another child</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader>
        <div className="w-12 h-12 rounded-2xl bg-accent/30 flex items-center justify-center mb-2">
          <UserPlus className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl">Register a student</CardTitle>
        <CardDescription>One form for each child. It takes about two minutes.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-8">
          <section className="space-y-4">
            <h3 className="font-semibold text-primary uppercase tracking-wide text-xs">Student</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field id="reg-first" label="First name *"><Input id="reg-first" name="firstName" required maxLength={60} /></Field>
              <Field id="reg-last" label="Last name *"><Input id="reg-last" name="lastName" required maxLength={60} /></Field>
              <Field id="reg-dob" label="Date of birth">
                <Input
                  id="reg-dob"
                  name="dob"
                  inputMode="numeric"
                  autoComplete="bday"
                  placeholder={DOB_PLACEHOLDER}
                  pattern={DOB_PATTERN}
                  maxLength={10}
                  value={dob}
                  onChange={(e) => setDob(formatDob(e.target.value))}
                />
              </Field>
              <Field id="reg-program" label="Program *">
                <Select value={program} onValueChange={setProgram}>
                  <SelectTrigger id="reg-program"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PROGRAMS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="font-semibold text-primary uppercase tracking-wide text-xs">Parent or guardian</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field id="reg-pname" label="Full name *"><Input id="reg-pname" name="parentName" required maxLength={120} /></Field>
              <Field id="reg-pphone" label="Mobile *"><Input id="reg-pphone" name="parentPhone" type="tel" required maxLength={40} /></Field>
              <div className="md:col-span-2">
                <Field id="reg-pemail" label="Student email or parent email *"><Input id="reg-pemail" name="parentEmail" type="email" required maxLength={160} /></Field>
              </div>
              <Field id="reg-ename" label="Emergency contact name"><Input id="reg-ename" name="emergencyName" maxLength={120} /></Field>
              <Field id="reg-ephone" label="Emergency contact mobile"><Input id="reg-ephone" name="emergencyPhone" type="tel" maxLength={40} /></Field>
            </div>
          </section>

          <section className="space-y-4">
            <Field id="reg-medical" label="Medical or allergy information">
              <Textarea id="reg-medical" name="medical" rows={2} maxLength={1000} />
            </Field>
            <Field id="reg-notes" label="Anything else we should know?">
              <Textarea id="reg-notes" name="notes" rows={2} maxLength={1000} />
            </Field>
          </section>

          <div className="flex items-start gap-3">
            <Checkbox id="reg-agree" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} />
            <Label htmlFor="reg-agree" className="text-sm leading-relaxed">
              I am the parent or guardian, and I agree to the{' '}
              <Link to="/terms" target="_blank" className="underline text-primary">Terms and Conditions</Link>.
            </Label>
          </div>

          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <Button type="submit" size="lg" className="w-full md:w-auto px-12" disabled={busy || !agreed}>
            {busy ? 'Sending…' : 'Send registration'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default RegisterForm;
