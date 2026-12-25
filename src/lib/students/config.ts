// Firebase web settings for the student portal (/students).
//
// These values are NOT secrets: Firebase web keys only identify the project.
// What keeps each student's details private is firestore.rules (repo root),
// which must be published in the Firebase console before going live.
//
// Fill these in from Firebase console -> Project settings -> Your apps -> Web app.
// While apiKey or projectId is empty, /students shows a "being set up" notice
// and makes no network calls.
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBm2zMku9ZXn5f8_6tRoyuxk-ZyCveHkjk',
  projectId: 'oromorc-students',
};

// Student usernames are turned into this made-up email domain for Firebase
// sign-in. No mail is ever sent to these addresses.
export const STUDENT_EMAIL_DOMAIN = 'students.oromorc.org';

export const isPortalConfigured = () =>
  Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);

// Students see "Go to course: coming soon" until this is true. Admins can always open the course.
export const COURSE_OPEN_FOR_STUDENTS = false;
