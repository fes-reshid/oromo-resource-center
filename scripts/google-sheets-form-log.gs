/**
 * Receives form submissions from oromorc.org, logs each one as a new row in
 * a sheet tab named after the form (one tab per form, auto-created), and
 * emails everyone who currently has access to this Sheet so they're alerted
 * the moment it happens. Add or remove who gets notified just by sharing or
 * unsharing the Sheet itself — nothing else to maintain.
 *
 * Setup:
 * 1. Create a new Google Sheet (or open an existing private one).
 * 2. Extensions -> Apps Script, delete the placeholder code, paste this file in.
 * 3. Deploy -> New deployment -> type "Web app".
 *      Execute as: Me
 *      Who has access: Anyone
 * 4. Copy the resulting Web app URL and send it back so it can be wired in.
 * 5. Share the Sheet (not the script) with anyone who should view it AND be
 *    emailed on every new submission.
 *
 * Registrations (workshop, Saturday School, student portal) are added as a
 * new row in the "Registrations" tab the moment someone sends the form.
 * It also emails the parent a short "we received your registration" note
 * for the registration forms (see confirmToParent at the end).
 *
 * Re-running "Deploy -> New deployment" after editing this file produces a
 * NEW url and breaks the old one — use "Manage deployments -> Edit -> New
 * version" instead if this script is ever updated later.
 *
 * SHARED_SECRET below must exactly match SHEET_LOG_TOKEN in the website's
 * src/lib/sheetsLog.ts. It isn't real security (this script's URL and the
 * matching website source are both public), but it filters out casual or
 * automated spam that doesn't know the expected request shape.
 */

var SHARED_SECRET = 'ACnlkyl_nbDOhz8kY5BcgHl9KvqGcrXEtsCfRGQxxsw';

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    if (data.token !== SHARED_SECRET) {
      return ContentService
        .createTextOutput(JSON.stringify({ success: false, error: 'Unauthorized' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var formType = (data.formType || 'Unknown').toString();
    var fields = data.fields || {};

    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // Registrations go straight into the main "Registrations" tab, in its own
    // columns, so the list is always up to date.
    if (CONFIRM_FORMS.indexOf(formType) !== -1 && ss.getSheetByName(REGISTRATIONS_TAB)) {
      addRegistrationRow(ss.getSheetByName(REGISTRATIONS_TAB), formType, fields);
      notifySheetAccessList(ss, formType, fields);
      confirmToParent(formType, fields);
      return ContentService
        .createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = ss.getSheetByName(formType);
    if (!sheet) {
      sheet = ss.insertSheet(formType);
      sheet.appendRow(['Submitted At']);
      sheet.setFrozenRows(1);
    }

    var lastCol = sheet.getLastColumn();
    var headers = lastCol > 0 ? sheet.getRange(1, 1, 1, lastCol).getValues()[0] : [];
    if (headers.length === 0) {
      headers = ['Submitted At'];
      sheet.getRange(1, 1, 1, 1).setValues([headers]);
    }

    // Any field name not seen before becomes a new column, so the sheet
    // adapts automatically if a form's fields change later.
    Object.keys(fields).forEach(function (key) {
      if (headers.indexOf(key) === -1) {
        headers.push(key);
        sheet.getRange(1, headers.length).setValue(key);
      }
    });

    var row = headers.map(function (header) {
      if (header === 'Submitted At') {
        return Utilities.formatDate(new Date(), 'Australia/Melbourne', 'yyyy-MM-dd HH:mm:ss');
      }
      return header in fields ? fields[header] : '';
    });
    sheet.appendRow(row);

    notifySheetAccessList(ss, formType, fields);
    confirmToParent(formType, fields);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function notifySheetAccessList(ss, formType, fields) {
  try {
    var file = DriveApp.getFileById(ss.getId());
    var owner = file.getOwner();
    var people = file.getEditors().concat(file.getViewers());
    if (owner) people.push(owner);

    var seen = {};
    var recipients = [];
    people.forEach(function (person) {
      var email = person.getEmail();
      if (email && !seen[email]) {
        seen[email] = true;
        recipients.push(email);
      }
    });
    if (recipients.length === 0) return;

    var lines = Object.keys(fields).map(function (key) {
      return key + ': ' + fields[key];
    });

    MailApp.sendEmail({
      to: recipients.join(','),
      subject: 'New ' + formType + ' submission — Oromo Resource Centre',
      body:
        'A new "' + formType + '" form was just submitted on oromorc.org.\n\n' +
        lines.join('\n') +
        '\n\nView all submissions: ' + ss.getUrl(),
    });
  } catch (err) {
    // Never let a notification failure stop the submission from being logged.
  }
}

// Forms whose parent gets an automatic "we received it" email.
var CONFIRM_FORMS = ['Islamic Workshop Registration', 'Student Portal Registration', 'Enrollment'];
// At most this many confirmations to one address per day, so the public
// web app can't be used to flood someone's inbox.
var MAX_PER_ADDRESS_PER_DAY = 6;

function confirmToParent(formType, fields) {
  try {
    if (CONFIRM_FORMS.indexOf(formType) === -1) return;
    var to = String(fields['Parent Email'] || '').trim();
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(to)) return;

    var cache = CacheService.getScriptCache();
    var key = 'sent:' + to.toLowerCase();
    var count = Number(cache.get(key) || 0);
    if (count >= MAX_PER_ADDRESS_PER_DAY) return;
    cache.put(key, String(count + 1), 21600); // 6 hours (the cache's limit)

    var clean = function (v) { return String(v || '').replace(/[\r\n<>]/g, ' ').trim().slice(0, 80); };
    var child = clean([fields['Child First Name'], fields['Child Last Name']].join(' ')) || 'your child';
    var parent = clean(fields['Parent/Guardian Name']);
    var program = clean(fields['Program'] || fields['Programme']) ||
      (formType === 'Enrollment' ? 'Saturday School' : 'Special One-Month Islamic Workshop');
    var when = /saturday/i.test(program) ? 'before classes start' : 'before the workshop starts';

    MailApp.sendEmail({
      to: to,
      name: 'Oromo Resource Centre',
      subject: 'Registration received: ' + child,
      body:
        'Assalamu alaikum' + (parent ? ' ' + parent : '') + ',\n\n' +
        'Thank you for registering ' + child + ' for the ' + program + '. We have received your form.\n\n' +
        'The centre will send ' + child + "'s username and first password " + when + '. ' +
        'Students sign in at oromorc.org/students.\n\n' +
        'If any details are wrong, please reply to this email.\n\n' +
        'Oromo Resource Centre',
    });
  } catch (err) {
    // A failed confirmation never stops the submission from being logged.
  }
}

// The tab that lists every registration, one row per child.
var REGISTRATIONS_TAB = 'Registrations';

function addRegistrationRow(sheet, formType, f) {
  var tz = 'Australia/Melbourne';
  var text = function (v) { return String(v == null ? '' : v).trim(); };
  // A leading ' keeps a phone number's first 0.
  var phone = function (v) { var t = text(v); return /^\+?\d[\d ]*$/.test(t) ? "'" + t : t; };
  var first = text(f['Child First Name']);
  var last = text(f['Child Last Name']);
  var parent = text(f['Parent/Guardian Name']);
  var program = text(f['Program'] || f['Programme']);
  var programme = /saturday/i.test(program) || formType === 'Enrollment' ? 'Saturday School' : 'Islamic Workshop';

  var dobText = text(f['Child Date of Birth']);
  var dob = '', age = '';
  var m = dobText.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    dob = Utilities.formatDate(d, tz, 'd MMM yyyy');
    var now = new Date();
    age = now.getFullYear() - d.getFullYear();
    if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) age--;
  } else if (dobText && dobText !== 'N/A') {
    dob = dobText;
  }

  // The same child (first and last name) with the same parent phone already listed?
  var dup = '';
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var digits = function (v) { return String(v).replace(/\D/g, '').replace(/^0/, ''); };
    var key = (first + ' ' + last + ' ' + digits(f['Parent Phone'])).toLowerCase();
    sheet.getRange(2, 1, lastRow - 1, 10).getValues().forEach(function (r) {
      if ((String(r[2]) + ' ' + String(r[3]) + ' ' + digits(r[9])).toLowerCase() === key) dup = 'Repeat of an earlier entry';
    });
  }

  var family = parent.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  var submitted = Utilities.formatDate(new Date(), tz, 'd MMM yyyy, h:mm a').replace('AM', 'am').replace('PM', 'pm');

  sheet.appendRow([
    submitted, programme, first, last, (first + ' ' + last).trim(), dob, age === '' ? '' : String(age),
    parent, text(f['Parent Email']), phone(f['Parent Phone']),
    text(f['Emergency Contact Name']), phone(f['Emergency Contact Phone']),
    text(f['Medical/Allergy Information']), text(f['Terms & Conditions Agreed']), text(f['Additional Notes']),
    family, dup, '',
  ]);
}
