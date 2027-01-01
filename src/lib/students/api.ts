// What the student portal stores, and the actions the pages use.
import { RAKAH_TOPIC, RAKAH_TOTAL } from '@/content/salah-exam';
import type { SavedCourse } from '@/lib/course/account';
import type { ExamResult } from '@/lib/course/record';
import { recordFrom, withDevice } from '@/lib/course/record';
import type { Practice } from '@/lib/course/summary';
import { FirestoreError, createDoc, deleteDoc, getDoc, getDocs, listDocs, updateDoc, type Doc } from './firestore';
import { createLogin, usernameToEmail, validSession, type Session } from './auth';
import { STUDENT_EMAIL_DOMAIN } from './config';
import { baseUsername, makeFirstPassword, nextFreeUsername } from './username';

export const SUBJECTS = [
  "Qur'an reading",
  'Tajweed',
  'Hifz (memorising)',
  'Arabic',
  'Islamic studies',
  'Afaan Oromoo',
  'Behaviour & manners',
] as const;

export const ATTENDANCE = ['present', 'late', 'absent'] as const;
export type Attendance = (typeof ATTENDANCE)[number];

export interface Registration {
  firstName: string;
  lastName: string;
  dob: string;
  program: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  emergencyName: string;
  emergencyPhone: string;
  medical: string;
  notes: string;
  status: 'pending' | 'approved' | 'declined';
  source: string;
  submittedAt: string;
  username?: string;
}

export interface Student {
  username: string;
  uid: string;
  firstName: string;
  lastName: string;
  dob: string;
  program: string;
  className: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  emergencyName: string;
  emergencyPhone: string;
  medical: string;
  notes: string;
  active: boolean;
  mustChangePassword: boolean;
  createdAt: string;
  lastLoginAt: string;
  firstPasswordMadeAt?: string;
  familyUid?: string; // the sign-in inside the family link, see family.ts
  familyKey?: string;
  familySentAt?: string; // when a teacher last sent the link
  offBoard?: boolean; // a teacher leaves them out of the leader board
}

export interface ProgressEntry {
  date: string; // YYYY-MM-DD
  subject: string;
  topic: string;
  score: number; // 0-100
  attendance: Attendance;
  comment: string;
  teacher: string;
  createdAt: string;
}

export interface Login {
  authEmail: string;
}

const now = () => new Date().toISOString();
const token = async (s: Session) => (await validSession(s)).idToken;

// ---------- Public ----------

export async function submitRegistration(
  r: Omit<Registration, 'status' | 'submittedAt' | 'source'>,
): Promise<void> {
  await createDoc('registrations', { ...r, status: 'pending', source: 'website', submittedAt: now() });
}

export async function lookupLogin(username: string): Promise<Login | null> {
  const d = await getDoc<Login>(`logins/${username.trim().toLowerCase()}`);
  return d?.data ?? null;
}

// ---------- Class check-in (oromorc.org/students/attendance) ----------
// A public, no-login "I'm here" board for today's class. Anyone can add
// their own username; nobody can read, change or remove another entry.

export interface Checkin {
  username: string;
  checkedInAt: string;
}

export const todayKey = () => new Date().toISOString().slice(0, 10);

export async function checkIn(username: string): Promise<void> {
  const clean = username.trim().toLowerCase();
  await createDoc(`checkins/${todayKey()}/entries`, { username: clean, checkedInAt: now() }, undefined, clean);
}

export async function listCheckins(date: string): Promise<Doc<Checkin>[]> {
  return listDocs<Checkin>(`checkins/${date}/entries`);
}

// ---------- Signed-in user ----------

export async function isAdmin(s: Session): Promise<boolean> {
  return Boolean(await getStaff(s));
}

// ---------- Teachers and admins (admins/{uid}) ----------

export interface Staff {
  role: string; // 'admin' (lead: can add teachers) or 'teacher'
  name?: string;
  email?: string;
  mustChangePassword?: boolean;
  addedAt?: string;
}

/** The signed-in person's admins/{uid} record, or null if they are not staff. */
export async function getStaff(s: Session): Promise<Staff | null> {
  try {
    const d = await getDoc<Staff>(`admins/${s.uid}`, await token(s));
    return d?.data ?? null;
  } catch {
    return null;
  }
}

export async function listStaff(s: Session) {
  const list = await listDocs<Staff>('admins', await token(s));
  return list.sort((a, b) => (a.data.role === 'admin' ? -1 : 1) - (b.data.role === 'admin' ? -1 : 1) || (a.data.name ?? '').localeCompare(b.data.name ?? ''));
}

export interface NewTeacher {
  name: string;
  email: string;
  password: string;
}

/** Makes a sign-in for a teacher (their own email) and gives it teacher rights. Lead admin only. */
export async function addTeacher(s: Session, name: string, email: string): Promise<NewTeacher> {
  const t = await token(s);
  const clean = email.trim().toLowerCase();
  const password = makeFirstPassword();
  const uid = await createLogin(clean, password);
  await createDoc('admins', { role: 'teacher', name: name.trim(), email: clean, mustChangePassword: true, addedAt: now() }, t, uid);
  return { name: name.trim(), email: clean, password };
}

/** Takes a teacher's rights away. Their sign-in stays but opens nothing. */
export async function removeTeacher(s: Session, uid: string) {
  await deleteDoc(`admins/${uid}`, await token(s));
}

export async function markStaffPasswordChanged(s: Session) {
  await updateDoc(`admins/${s.uid}`, { mustChangePassword: false }, await token(s));
}

export async function findMyStudent(s: Session, username: string): Promise<Student | null> {
  try {
    const d = await getDoc<Student>(`students/${username}`, await token(s));
    return d && d.data.uid === s.uid ? d.data : null;
  } catch (err) {
    // 403 = not their record, or their login is turned off.
    if ((err as { status?: number }).status === 403) return null;
    throw err;
  }
}

/** For a teacher, or for the student’s own. */
export const getStudent = async (s: Session, username: string) => (await getDoc<Student>(`students/${username}`, await token(s)))?.data ?? null;

export async function markPasswordChanged(s: Session, username: string) {
  await updateDoc(`students/${username}`, { mustChangePassword: false, lastLoginAt: now() }, await token(s));
}

export async function recordLogin(s: Session, username: string) {
  await updateDoc(`students/${username}`, { lastLoginAt: now() }, await token(s)).catch(() => undefined);
}

export async function listProgress(s: Session, username: string): Promise<Doc<ProgressEntry>[]> {
  const docs = await listDocs<ProgressEntry>(`students/${username}/progress`, await token(s));
  return docs.sort((a, b) => b.data.date.localeCompare(a.data.date) || b.data.createdAt.localeCompare(a.data.createdAt));
}

/** What a teacher gave for the two rak‘ahs of the final examination, out of 50, with a few words. */
export interface ExamMark { marks: number; comment: string; teacher: string; on: string }

/** It is kept with the student’s progress, under a name of its own. The latest one counts. ‘progress’ has the newest first. */
export const examMarkFrom = (progress: ProgressEntry[]): ExamMark | null => {
  const last = progress.find((e) => e.topic === RAKAH_TOPIC);
  return last ? { marks: Math.round((last.score / 100) * RAKAH_TOTAL), comment: last.comment, teacher: last.teacher, on: last.date } : null;
};

export const findExamMark = async (s: Session, username: string) => examMarkFrom((await listProgress(s, username)).map((d) => d.data));

/** True when a student has prayed the two rak‘ahs, or prayed them again, and no teacher has marked them since. */
export const waitsForMark = (exam: ExamResult | undefined, mark: ExamMark | null) => Boolean(exam?.prayed) && (!mark || exam!.prayed > mark.on);

// ---------- What someone has done in the courses (saved by the course page, lib/course/account.ts) ----------

export const courseRecordOf = {
  student: (username: string) => `students/${username}/course/saved`,
  teacher: (uid: string) => `admins/${uid}/course/saved`,
};

/** What these students have done, by username. Someone who has not opened a course yet is not in it. */
export async function listPractice(s: Session, usernames: string[]): Promise<Record<string, Practice>> {
  const [docs, { practiceFrom }] = await Promise.all([
    getDocs<SavedCourse>(usernames.map(courseRecordOf.student), await token(s)),
    import('@/lib/course/summary'),
  ]);
  return Object.fromEntries(docs.map(({ path, data, version }) => [path.split('/')[1], practiceFrom(recordFrom(data.record), version)]));
}

/** A student’s own, also when some of it is only on this device so far. */
export async function myPractice(s: Session, username: string): Promise<Practice> {
  const [saved, { practiceFrom }] = await Promise.all([
    token(s).then((t) => getDoc<SavedCourse>(courseRecordOf.student(username), t)).catch(() => null),
    import('@/lib/course/summary'),
  ]);
  return practiceFrom(withDevice(username, recordFrom(saved?.data.record ?? '')), saved?.version);
}

/** False until the newest firestore.rules are published: before that, the database keeps no course records. */
export async function courseSavingIsOn(s: Session): Promise<boolean> {
  try {
    await getDoc(courseRecordOf.teacher(s.uid), await token(s));
    return true;
  } catch (e) {
    if (e instanceof FirestoreError && e.status === 403) return false;
    throw e;
  }
}

// ---------- Admin ----------

export async function listRegistrations(s: Session) {
  const docs = await listDocs<Registration>('registrations', await token(s));
  return docs.sort((a, b) => (b.data.submittedAt ?? '').localeCompare(a.data.submittedAt ?? ''));
}

export async function listStudents(s: Session) {
  const docs = await listDocs<Student>('students', await token(s));
  return docs.sort((a, b) => a.data.lastName.localeCompare(b.data.lastName) || a.data.firstName.localeCompare(b.data.firstName));
}

export async function setRegistrationStatus(s: Session, id: string, status: Registration['status']) {
  await updateDoc(`registrations/${id}`, { status }, await token(s));
}

export async function importRegistrations(s: Session, rows: Omit<Registration, 'status' | 'submittedAt'>[]) {
  const t = await token(s);
  for (const r of rows) {
    await createDoc('registrations', { ...r, status: 'pending', submittedAt: now() }, t);
  }
}

export interface NewLogin {
  username: string;
  password: string;
  name: string;
}

// Gives a registered student their own login:
// username = 5 letters of last name + 1 of first name (number added if taken).
export async function approveAndCreateLogin(
  s: Session,
  reg: Doc<Registration>,
  className: string,
  takenUsernames: Set<string>,
): Promise<NewLogin> {
  const t = await token(s);
  const base = baseUsername(reg.data.firstName, reg.data.lastName);
  if (!base) throw new Error('This registration has no usable name to make a username from.');

  // Check the shared username list too, in case another admin just made one.
  let username = nextFreeUsername(base, takenUsernames);
  while (await getDoc(`logins/${username}`, t)) {
    takenUsernames.add(username);
    username = nextFreeUsername(base, takenUsernames);
  }

  const password = makeFirstPassword();
  const authEmail = usernameToEmail(username);
  // Claim the username first so two admins can't take the same one.
  await createDoc('logins', { authEmail }, t, username);
  const uid = await createLogin(authEmail, password);

  const d = reg.data;
  await createDoc(
    'students',
    {
      username,
      uid,
      firstName: d.firstName,
      lastName: d.lastName,
      dob: d.dob,
      program: d.program,
      className,
      parentName: d.parentName,
      parentPhone: d.parentPhone,
      parentEmail: d.parentEmail,
      emergencyName: d.emergencyName,
      emergencyPhone: d.emergencyPhone,
      medical: d.medical,
      notes: d.notes,
      active: true,
      mustChangePassword: true,
      createdAt: now(),
      lastLoginAt: '',
    },
    t,
    username,
  );
  await updateDoc(`registrations/${reg.id}`, { status: 'approved', username }, t);
  takenUsernames.add(username);
  return { username, password, name: `${d.firstName} ${d.lastName}` };
}

// Firebase can't set someone else's password from a browser, so a reset gives
// the student a fresh sign-in behind the same username. Progress is kept.
export async function resetStudentPassword(s: Session, student: Student): Promise<NewLogin> {
  const t = await token(s);
  const password = makeFirstPassword();
  const stamp = Date.now().toString(36);
  const authEmail = usernameToEmail(`${student.username}.r${stamp}`);
  const uid = await createLogin(authEmail, password);
  await updateDoc(`logins/${student.username}`, { authEmail }, t);
  await updateDoc(`students/${student.username}`, { uid, mustChangePassword: true }, t);
  await leaveBoard(s, student.uid); // it comes back under the new sign-in
  return { username: student.username, password, name: `${student.firstName} ${student.lastName}` };
}

/** Takes a student’s line off the leader board (board.ts). Before the newest rules are published there is none. */
const leaveBoard = async (s: Session, uid: string) => deleteDoc(`board/${uid}`, await token(s)).catch(() => undefined);

export async function updateStudent(s: Session, username: string, data: Partial<Student>) {
  await updateDoc(`students/${username}`, data as Record<string, string | boolean>, await token(s));
  if (data.active === false || data.offBoard) {
    const student = await getStudent(s, username);
    if (student) await leaveBoard(s, student.uid);
  }
}

export async function addProgress(s: Session, username: string, e: Omit<ProgressEntry, 'createdAt'>) {
  await createDoc(`students/${username}/progress`, { ...e, createdAt: now() }, await token(s));
}

export async function removeProgress(s: Session, username: string, id: string) {
  await deleteDoc(`students/${username}/progress/${id}`, await token(s));
}

// ---------- Fresh first password (for emailing a family) ----------

export interface FreshLogin {
  username: string;
  firstName: string;
  password: string;
}

/**
 * Gives a student a new first password. Firebase won't let an admin change
 * another person's password from the browser, so this makes a new sign-in
 * account under a fresh hidden email and points the username at it. The old
 * first password stops working. Only for students who haven't signed in yet.
 */
export async function makeFreshFirstPassword(s: Session, student: Doc<Student>): Promise<FreshLogin> {
  const t = await token(s);
  const st = student.data;
  if (st.lastLoginAt || st.mustChangePassword === false) {
    throw new Error(`${st.firstName} has already signed in, so their password wasn't changed.`);
  }
  const password = makeFirstPassword();
  const authEmail = `${st.username}.${Date.now().toString(36)}@${STUDENT_EMAIL_DOMAIN}`;
  const uid = await createLogin(authEmail, password);
  await updateDoc(`logins/${st.username}`, { authEmail }, t);
  await updateDoc(`students/${student.id}`, { uid, mustChangePassword: true, firstPasswordMadeAt: now() }, t);
  return { username: st.username, firstName: st.firstName, password };
}

