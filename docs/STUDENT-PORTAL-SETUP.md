# Student portal (oromorc.org/students) — setup

The portal runs on the existing GitHub Pages site. Logins and student records
are kept in Firebase (Google), on the free Spark plan. No card is needed.

## What it does

- **Register** tab: families send one form per child. It lands in the portal
  as "waiting", and still sends the usual email copy and Google Sheet row.
- **Sign in**: students use their username and password. Username = first five
  letters of the last name + first letter of the first name (`Ayaan Abdullahi`
  → `abdula`). Short last names are used whole (`Ali` → `alif`). If taken, a
  number is added (`abdula2`). Students must choose their own password the
  first time they sign in.
- **Student view**: after signing in, a student lands on the Salah Course
  (`/course`). "My portal" there opens both courses with how far they are, their
  attendance, average score, a progress chart, progress by subject, and every
  lesson note. A student can only ever see their own.
- **Courses**: stars, finished lessons and lines known by heart are saved to the
  student's own account (one document, `students/{username}/course/saved`), so
  they are there on every phone and computer. Without internet they stay on the
  device and are saved later. Teachers see them under **Progress** and in each
  student's panel.
- **Admin view** (sign in with your own email): registrations waiting, "Give
  login" (makes the username and a first password, with copy and print
  buttons), the student list with search and CSV download, a panel per student
  to record lessons, set a class, turn a login off, or make a new password,
  and "Import from sheet" to paste the existing registrations.

## One-time Firebase setup (about 15 minutes)

1. https://console.firebase.google.com → **Add project** → name it e.g.
   `oromorc-students` (Google Analytics not needed).
2. **Build → Authentication → Get started → Email/Password → Enable → Save.**
   Then **Settings → Authorized domains → Add domain → `oromorc.org`.**
3. **Build → Firestore Database → Create database → production mode**,
   location `australia-southeast2 (Melbourne)`.
4. **Firestore → Rules**: replace everything with the contents of
   `firestore.rules` from this repo → **Publish**. Do this again whenever that
   file changes. While the published rules are too old, the lead admin sees
   "One step is left" on the admin page, with a button that copies the new ones.
5. **Authentication → Users → Add user**: your email and a strong password.
   Copy the **User UID** shown in the list.
6. **Firestore → Data → Start collection** `admins` → Document ID = that UID →
   add a field `role` (string) = `admin` → Save. Repeat for each teacher who
   should record progress.
7. **Project settings (gear) → Your apps → Web `</>`** → register "ORC
   website" → copy `apiKey` and `projectId` into
   `src/lib/students/config.ts`. These two values are not secret.

Until step 7 is done, /students shows a "coming soon" card with a link to the
enrollment page, so the site is safe to deploy either way.

## Good to know

- Firebase can't set another person's password from a website, so "New
  password" quietly gives the student a fresh sign-in behind the same username.
  Their progress stays. Old sign-ins show in Authentication → Users and can be
  deleted there.
- "Turn login off" blocks the student from seeing anything straight away.
- Leave Authentication's "Enable create (sign-up)" setting on: the admin view
  uses it to make student logins. A stranger could make a bare sign-in, but the
  rules give it access to nothing.
