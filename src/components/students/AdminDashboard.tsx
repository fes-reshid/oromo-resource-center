import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Download, FileUp, GraduationCap, Inbox, KeyRound, LogOut, Printer, RefreshCw, Search, ShieldCheck, UserCheck, Users, UsersRound, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import type { Session } from '@/lib/students/auth';
import {
  approveAndCreateLogin, importRegistrations, listRegistrations, listStudents, setRegistrationStatus, updateStudent,
  type NewLogin, type Registration, type Student,
} from '@/lib/students/api';
import type { Doc } from '@/lib/students/firestore';
import { firstNameOf } from '@/lib/students/contact';
import { getMailSetup, type MailSetup } from '@/lib/students/mail';
import { parsePastedRows, personKey } from '@/lib/students/importRows';
import { printAttendanceSheet } from '@/lib/students/printAttendance';
import { baseUsername, nextFreeUsername } from '@/lib/students/username';
import BulkCredentialsDialog from './BulkCredentialsDialog';
import CredentialsDialog from './CredentialsDialog';
import FamilyEmailPanel from './FamilyEmailPanel';
import { FamilyLinkDialog } from './FamilyLink';
import Minimisable from '@/components/Minimisable';
import ProgressPanel from './ProgressPanel';
import LeaderBoardWindow from './LeaderBoardWindow';
import RulesNotice from './RulesNotice';
import StudentSheet, { type StudentTab } from './StudentSheet';
import TeachersPanel from './TeachersPanel';
import './quest.css';
import { formatDate } from './progressUi';

interface Props {
  session: Session;
  onSignOut: () => void;
  onOpenCourse: () => void;
  onChangePassword: () => void;
  /** 'admin' is the lead admin (can add teachers); 'teacher' can do everything else. */
  role: string;
  name?: string;
}

const csvCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

const AdminDashboard = ({ session, onSignOut, onOpenCourse, onChangePassword, role, name }: Props) => {
  const { toast } = useToast();
  const [regs, setRegs] = useState<Doc<Registration>[]>([]);
  const [students, setStudents] = useState<Doc<Student>[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState('');
  const [approving, setApproving] = useState<Doc<Registration> | null>(null);
  const [className, setClassName] = useState('');
  const [busy, setBusy] = useState(false);
  const [newLogin, setNewLogin] = useState<NewLogin | null>(null);
  const [openStudent, setOpenStudent] = useState<{ id: string; at: StudentTab | 'record' } | null>(null);
  const [pasted, setPasted] = useState('');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkClass, setBulkClass] = useState('');
  const [bulkProgress, setBulkProgress] = useState<{ done: number; total: number } | null>(null);
  const [bulkLogins, setBulkLogins] = useState<NewLogin[] | null>(null);
  const [bulkFailed, setBulkFailed] = useState<string[]>([]);
  const [tab, setTab] = useState<string | null>(null);
  const [version, setVersion] = useState(0); // goes up when everything is read again
  const [boardOpen, setBoardOpen] = useState(false);
  const [linkFor, setLinkFor] = useState<Student[][]>([]); // families to send a parent link to: the first one is open, the others come after it

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r, s] = await Promise.all([listRegistrations(session), listStudents(session)]);
      setRegs(r);
      setStudents(s);
      setVersion((v) => v + 1);
    } catch (err) {
      toast({ title: 'Could not load', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [session, toast]);

  useEffect(() => { load(); }, [load]);

  // How emails are sent from here, once the lead admin has set it up.
  const [mail, setMail] = useState<MailSetup | null>(null);
  useEffect(() => { getMailSetup(session).then((m) => setMail(m?.url ? m : null)).catch(() => undefined); }, [session]);

  /** Remembers the day on which these students’ parent link was sent. It is only a reminder for the teachers. */
  const linkWasSent = useCallback((usernames: string[]) => {
    const familySentAt = new Date().toISOString();
    setStudents((list) => list.map((s) => (usernames.includes(s.data.username) ? { ...s, data: { ...s.data, familySentAt } } : s)));
    usernames.forEach((username) => updateStudent(session, username, { familySentAt }).catch(() => undefined));
  }, [session]);

  const taken = useMemo(() => new Set(students.map((s) => s.id)), [students]);
  const pending = regs.filter((r) => r.data.status === 'pending');
  const shownRegs = showAll ? regs : pending;

  // Same child + same parent mobile registered more than once.
  const dupes = useMemo(() => {
    const seen = new Map<string, number>();
    regs.forEach((r) => seen.set(personKey(r.data), (seen.get(personKey(r.data)) ?? 0) + 1));
    return seen;
  }, [regs]);

  const shownStudents = students.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const d = s.data;
    return [d.firstName, d.lastName, d.username, d.className, d.parentName, d.parentPhone].some((v) => (v ?? '').toLowerCase().includes(q));
  });

  const approve = async () => {
    if (!approving) return;
    setBusy(true);
    try {
      const login = await approveAndCreateLogin(session, approving, className.trim(), new Set(taken));
      setApproving(null);
      setClassName('');
      setNewLogin(login);
      await load();
    } catch (err) {
      toast({ title: 'Login not made', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  // Registrations that look like the same child sent twice are left for the
  // admin to check one by one.
  const bulkReady = pending.filter((r) => (dupes.get(personKey(r.data)) ?? 0) < 2);
  const bulkSkipped = pending.length - bulkReady.length;

  const giveAllLogins = async () => {
    const list = bulkReady;
    setBusy(true);
    setBulkOpen(false);
    setBulkProgress({ done: 0, total: list.length });
    const made: NewLogin[] = [];
    const failed: string[] = [];
    const takenNow = new Set(taken);
    for (const r of list) {
      try {
        made.push(await approveAndCreateLogin(session, r, bulkClass.trim(), takenNow));
      } catch {
        failed.push(`${r.data.firstName} ${r.data.lastName}`);
      }
      setBulkProgress({ done: made.length + failed.length, total: list.length });
    }
    setBulkProgress(null);
    setBusy(false);
    setBulkClass('');
    setBulkFailed(failed);
    setBulkLogins(made);
    load();
  };

  const decline = async (r: Doc<Registration>) => {
    if (!window.confirm(`Mark ${r.data.firstName} ${r.data.lastName}'s registration as declined (for example a duplicate)?`)) return;
    await setRegistrationStatus(session, r.id, 'declined').catch((e) => toast({ title: 'Not saved', description: e.message, variant: 'destructive' }));
    load();
  };

  const parsed = useMemo(() => parsePastedRows(pasted), [pasted]);
  const existingKeys = useMemo(() => new Set(regs.map((r) => personKey(r.data))), [regs]);
  const freshRows = useMemo(() => {
    const keys = new Set(existingKeys);
    return parsed.rows.filter((r) => {
      const k = personKey(r);
      if (keys.has(k)) return false;
      keys.add(k);
      return true;
    });
  }, [parsed.rows, existingKeys]);

  const runImport = async () => {
    setBusy(true);
    try {
      await importRegistrations(session, freshRows);
      toast({ title: `${freshRows.length} registrations added`, description: 'They are waiting in Registrations for you to give logins.' });
      setPasted('');
      await load();
    } catch (err) {
      toast({ title: 'Import stopped', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  const exportCsv = () => {
    const cols: (keyof Student)[] = ['username', 'firstName', 'lastName', 'dob', 'program', 'className', 'parentName', 'parentPhone', 'parentEmail', 'emergencyName', 'emergencyPhone', 'medical', 'active', 'lastLoginAt'];
    const lines = [cols.join(','), ...students.map((s) => cols.map((c) => csvCell(s.data[c])).join(','))];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `orc-students-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const proposed = approving
    ? nextFreeUsername(baseUsername(approving.data.firstName, approving.data.lastName), taken)
    : '';
  const open = students.find((s) => s.id === openStudent?.id)?.data;

  const lead = role === 'admin';
  const withLogin = students.filter((s) => s.data.active).length;
  const signedIn = students.filter((s) => s.data.lastLoginAt).length;
  const classCount = new Set(students.map((s) => s.data.className).filter(Boolean)).size;
  const duplicateCount = pending.filter((r) => (dupes.get(personKey(r.data)) ?? 0) > 1).length;
  const STATS = [
    { icon: Inbox, label: 'Waiting for a login', value: pending.length, colour: '#f08a24' },
    { icon: Users, label: 'Students with a login', value: withLogin, colour: '#0f9d76' },
    { icon: UserCheck, label: 'Have signed in', value: signedIn, colour: '#3b82f6' },
    { icon: GraduationCap, label: 'Classes', value: classCount, colour: '#7c5cff' },
    { icon: Users, label: 'Possible duplicates', value: duplicateCount, colour: '#e5484d' },
  ];

  const activeTab = tab ?? (pending.length ? 'registrations' : 'students');
  const navItems = [
    { value: 'registrations', icon: Inbox, label: 'Registrations', badge: pending.length || undefined },
    { value: 'students', icon: Users, label: 'Students' },
    { value: 'progress', icon: GraduationCap, label: 'Progress' },
    ...(lead ? [{ value: 'teachers', icon: UsersRound, label: 'Teachers' }] : []),
    { value: 'import', icon: FileUp, label: 'Import from sheet' },
  ];

  return (
    <div className="quest space-y-6">
      {/* Welcome banner: a framed photo, like the Tuhfatul Atfaal portal, in ORC's own colours. */}
      <div className="relative overflow-hidden rounded-[2rem] border-4 border-amber-300/70 shadow-xl">
        <img src="/lovable-uploads/gallery-1.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/95 via-emerald-900/90 to-emerald-800/70" />
        <div className="relative text-white p-6 md:p-8">
        <p className="text-amber-300/80 text-sm" style={{ fontFamily: 'serif' }}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <div className="mt-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <p className="text-amber-300 font-semibold text-sm tracking-wide">{lead ? 'Lead admin' : 'Teacher'} portal</p>
            <h2 className="text-2xl md:text-3xl font-bold mt-1">{name ? `Assalāmu ʿalaykum, ${name.split(' ')[0]}` : 'Student management'}</h2>
            <p className="text-white/70 mt-1 max-w-xl text-sm">Check registrations, give logins, and keep track of students in the workshop course.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {bulkReady.length > 0 && (
              <Button className="rounded-full bg-amber-400 text-emerald-950 hover:bg-amber-300" onClick={() => setBulkOpen(true)} disabled={busy}>
                <KeyRound className="h-4 w-4 mr-2" />
                {bulkProgress ? `Making ${bulkProgress.done} of ${bulkProgress.total}…` : `Give all logins (${bulkReady.length})`}
              </Button>
            )}
            <Button variant="outline" className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white" onClick={onOpenCourse}>
              <BookOpen className="h-4 w-4 mr-2" />Salah Course
            </Button>
            <Button variant="outline" className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white" onClick={load} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />Refresh
            </Button>
            <Button variant="ghost" className="rounded-full text-white/80 hover:bg-white/10 hover:text-white" onClick={onChangePassword}>
              <ShieldCheck className="h-4 w-4 mr-2" />My password
            </Button>
            <Button variant="ghost" className="rounded-full text-white/80 hover:bg-white/10 hover:text-white" onClick={onSignOut}>
              <LogOut className="h-4 w-4 mr-2" />Sign out
            </Button>
          </div>
        </div>
        </div>
      </div>

      {lead && <RulesNotice session={session} />}

      {/* Identity panel: a big gold-bordered cream card, like the Tuhfatul Atfaal portal's. */}
      <Minimisable id="admin-overview" title="ORC Teacher Portal">
        <div
          className="rounded-[1.6rem] border-[3px] border-amber-200 bg-[#fffdf6] p-6 md:p-8 space-y-6"
          style={{ boxShadow: '0 12px 30px 0 rgba(60,45,20,0.14)' }}
        >
          <div className="flex flex-wrap items-center justify-center gap-4 text-center sm:text-left sm:justify-start">
            {[Inbox, Users, GraduationCap].map((Icon, i) => (
              <span key={i} className="w-11 h-11 rounded-full bg-emerald-50 border border-amber-200 flex items-center justify-center text-emerald-700">
                <Icon className="h-5 w-5" />
              </span>
            ))}
            <div>
              <h3 className="text-2xl text-emerald-900" style={{ fontFamily: 'Marcellus, serif' }}>ORC Teacher Portal</h3>
              <p className="text-base text-muted-foreground" style={{ fontFamily: '"Cormorant Garamond", serif' }}>Oromo Resource Centre · Workshop management</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {STATS.map(({ icon: Icon, label, value, colour }) => (
              <div key={label} className="rounded-2xl bg-white shadow-sm p-5 flex items-center gap-4 border border-amber-100 border-b-4" style={{ borderBottomColor: colour }}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0" style={{ background: colour }}><Icon className="h-6 w-6" /></div>
                <div><p className="text-sm text-muted-foreground">{label}</p><p className="fd text-2xl font-bold leading-tight">{value}</p></div>
              </div>
            ))}
          </div>

          {withLogin > 0 && (
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="fd font-semibold">Students who have signed in</span>
                <span className="text-muted-foreground">{signedIn} of {withLogin}</span>
              </div>
              <div className="h-3 rounded-full bg-[#e9edf5] overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-[#0f9d76] to-[#f2c46d] transition-all" style={{ width: `${Math.round((signedIn / withLogin) * 100)}%` }} />
              </div>
            </div>
          )}
        </div>
      </Minimisable>

      <Tabs value={activeTab} onValueChange={setTab} className="grid lg:grid-cols-[220px_1fr] gap-6 items-start">
        <TabsList className="h-auto w-full flex-col items-stretch gap-1 bg-transparent p-0 lg:sticky lg:top-24">
          {navItems.map(({ value, icon: Icon, label, badge }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="w-full justify-start gap-2.5 rounded-xl px-3 py-2 text-sm font-medium data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none"
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-left">{label}</span>
              {badge ? <Badge className="ml-auto">{badge}</Badge> : null}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="min-w-0 space-y-4">
        <TabsContent value="registrations" className="mt-0">
          <Minimisable id="admin-registrations" title="Registrations">
            <Card className="border border-amber-100 shadow-md rounded-3xl">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Registrations</CardTitle>
                  <CardDescription>Check each one, then give the student a login.</CardDescription>
                </div>
                <div className="flex flex-wrap gap-2 justify-end">
                  {bulkReady.length > 0 && (
                    <Button size="sm" onClick={() => setBulkOpen(true)} disabled={busy}>
                      <KeyRound className="h-4 w-4 mr-1" />
                      {bulkProgress ? `Making ${bulkProgress.done} of ${bulkProgress.total}…` : `Give all logins (${bulkReady.length})`}
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => setShowAll((v) => !v)}>{showAll ? 'Show waiting only' : 'Show all'}</Button>
                </div>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Parent</TableHead>
                      <TableHead className="hidden md:table-cell">Program</TableHead>
                      <TableHead className="hidden md:table-cell">Sent</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {shownRegs.length === 0 && (
                      <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-10">{loading ? 'Loading…' : 'Nothing waiting.'}</TableCell></TableRow>
                    )}
                    {shownRegs.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>
                          <p className="font-medium">{r.data.firstName} {r.data.lastName}</p>
                          <div className="flex gap-1 mt-1">
                            {(dupes.get(personKey(r.data)) ?? 0) > 1 && <Badge variant="outline" className="text-earth-brown border-accent">Possible duplicate</Badge>}
                            {r.data.medical && <Badge variant="outline" className="text-destructive border-destructive/40">Medical note</Badge>}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{r.data.parentName}<br /><span className="text-muted-foreground">{r.data.parentPhone}</span></TableCell>
                        <TableCell className="hidden md:table-cell text-sm">{r.data.program}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm">{formatDate(r.data.submittedAt)}</TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          {r.data.status === 'pending' ? (
                            <>
                              <Button size="sm" onClick={() => setApproving(r)}><GraduationCap className="h-4 w-4 mr-1" />Give login</Button>
                              <Button size="icon" variant="ghost" aria-label="Decline" onClick={() => decline(r)}><X className="h-4 w-4" /></Button>
                            </>
                          ) : (
                            <Badge variant={r.data.status === 'approved' ? 'secondary' : 'outline'} className="capitalize">
                              {r.data.status === 'approved' ? `Login: ${r.data.username}` : r.data.status}
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Minimisable>
        </TabsContent>

        <TabsContent value="progress">
          <Minimisable id="admin-progress" title="Student progress">
            <ProgressPanel session={session} students={students} version={version} openId={openStudent?.id ?? null} onOpenStudent={(id, at) => setOpenStudent({ id, at })} onParentLink={(s) => setLinkFor([[s]])} onLeaderBoard={() => setBoardOpen(true)} />
          </Minimisable>
        </TabsContent>

        <TabsContent value="students">
          <Minimisable id="family-emails" title="Write to families: logins and parent links" className="mb-6">
            <FamilyEmailPanel session={session} lead={lead} students={students} mail={mail} onMail={setMail} onChanged={load} onLinkSent={linkWasSent} onParentLink={setLinkFor} />
          </Minimisable>
          <Minimisable id="admin-student-list" title="Student list">
            <Card className="border border-amber-100 shadow-md rounded-3xl">
              <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div className="relative md:w-80">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-9" placeholder="Search name, username, class, parent" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <Button variant="outline" onClick={() => printAttendanceSheet(students, 10)} disabled={!students.length}><Printer className="h-4 w-4 mr-2" />Print attendance sheet</Button>
                <Button variant="outline" onClick={exportCsv} disabled={!students.length}><Download className="h-4 w-4 mr-2" />Download list</Button>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Username</TableHead>
                      <TableHead className="hidden md:table-cell">Class</TableHead>
                      <TableHead className="hidden md:table-cell">Last sign-in</TableHead>
                      <TableHead><span className="sr-only">Open</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {shownStudents.length === 0 && (
                      <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-10">{loading ? 'Loading…' : 'No students yet. Give a login from Registrations.'}</TableCell></TableRow>
                    )}
                    {shownStudents.map(({ id, data: s }) => (
                      <TableRow key={id} className="cursor-pointer" onClick={() => setOpenStudent({ id, at: 'details' })}>
                        <TableCell className="font-medium">{s.firstName} {s.lastName}{!s.active && <Badge variant="destructive" className="ml-2">Off</Badge>}</TableCell>
                        <TableCell className="font-mono">{s.username}</TableCell>
                        <TableCell className="hidden md:table-cell">{s.className || '–'}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm">{s.lastLoginAt ? formatDate(s.lastLoginAt) : 'Not yet'}</TableCell>
                        <TableCell className="text-right"><Button size="sm" variant="outline">Open</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Minimisable>
        </TabsContent>

        {lead && (
          <TabsContent value="teachers">
            <Minimisable id="admin-teachers" title="Teachers">
              <TeachersPanel session={session} />
            </Minimisable>
          </TabsContent>
        )}

        <TabsContent value="import" className="mt-0">
          <Minimisable id="admin-import" title="Import registrations from a sheet">
            <Card className="border border-amber-100 shadow-md rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><FileUp className="h-5 w-5 text-primary" />Import registrations from a sheet</CardTitle>
                <CardDescription>
                  In Google Sheets, select the rows with their headings, copy, and paste here. Children already listed (same name and parent mobile) are skipped.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea rows={8} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder={'Child First Name\tChild Last Name\tParent/Guardian Name\tParent Phone\t…'} className="font-mono text-xs" />
                {pasted && (
                  <div className="text-sm space-y-1">
                    <p>Found <b>{parsed.rows.length}</b> rows; <b>{freshRows.length}</b> are new.</p>
                    {parsed.unknownHeadings.length > 0 && <p className="text-muted-foreground">Columns left out: {parsed.unknownHeadings.join(', ')}</p>}
                  </div>
                )}
                <Button disabled={busy || freshRows.length === 0} onClick={runImport}>Add {freshRows.length || ''} registrations</Button>
              </CardContent>
            </Card>
          </Minimisable>
        </TabsContent>
        </div>
      </Tabs>

      <Dialog open={Boolean(approving)} onOpenChange={(o) => !o && setApproving(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Give {approving?.data.firstName} a login</DialogTitle>
            <DialogDescription>
              Username will be <span className="font-mono font-semibold text-foreground">{proposed}</span> (five letters of the last name and the first letter of the first name).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="approve-class">Class (optional)</Label>
            <Input id="approve-class" value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g. Level 1 girls" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproving(null)}>Cancel</Button>
            <Button onClick={approve} disabled={busy}>{busy ? 'Making login…' : 'Make login'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkOpen} onOpenChange={(o) => !o && setBulkOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Give all {bulkReady.length} students a login?</DialogTitle>
            <DialogDescription>
              Each gets a username (five letters of the last name and the first letter of the first name) and a first password.
              You will see them all at the end, once only, to print or copy.
              {bulkSkipped > 0 && ` ${bulkSkipped} marked as a possible duplicate are left for you to check one by one.`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="bulk-class">Class for all of them (optional)</Label>
            <Input id="bulk-class" value={bulkClass} onChange={(e) => setBulkClass(e.target.value)} placeholder="e.g. January workshop" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkOpen(false)}>Cancel</Button>
            <Button onClick={giveAllLogins} disabled={busy}>Make {bulkReady.length} logins</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BulkCredentialsDialog logins={bulkLogins} failed={bulkFailed} onClose={() => { setBulkLogins(null); setBulkFailed([]); }} />
      <CredentialsDialog login={newLogin} onClose={() => setNewLogin(null)} />
      {open && (
        <StudentSheet
          key={`panel-${open.username}`}
          session={session}
          student={open}
          start={openStudent!.at}
          onClose={() => setOpenStudent(null)}
          onChanged={load}
          onNewLogin={setNewLogin}
          onParentLink={(s) => setLinkFor([[s]])}
        />
      )}
      {linkFor.length > 0 && (
        <FamilyLinkDialog
          key={`link-${linkFor[0].map((s) => s.username).join()}`}
          session={session}
          lead={lead}
          mail={mail}
          students={linkFor[0]}
          next={linkFor[1] && { name: firstNameOf(linkFor[1][0].parentName) || linkFor[1][0].firstName, onOpen: () => setLinkFor(linkFor.slice(1)) }}
          onSent={linkWasSent}
          onClose={() => setLinkFor([])}
        />
      )}
      {boardOpen && <LeaderBoardWindow session={session} lead={lead} students={students} onChanged={load} onClose={() => setBoardOpen(false)} />}
    </div>
  );
};

export default AdminDashboard;
