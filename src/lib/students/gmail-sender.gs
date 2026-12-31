// Oromo Resource Centre: sends the emails that teachers write on oromorc.org/students.
// Every family gets its own email. This text can only send emails. It cannot read any of yours.

const KEY = '%KEY%'; // secret: only the teachers' page of oromorc.org knows it

function doPost(request) {
  let answer;
  try {
    answer = sendAll(JSON.parse(request.postData.contents));
  } catch (error) {
    answer = { problem: String(error.message || error) };
  }
  return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON);
}

function sendAll(asked) {
  if (asked.key !== KEY) return { problem: 'key' };
  const memory = CacheService.getScriptCache(); // for six hours: nobody gets the same email twice
  const sent = [];
  const failed = [];
  for (const mail of asked.mails) {
    if (!memory.get(mail.id)) {
      if (MailApp.getRemainingDailyQuota() < mail.to.length) break; // Gmail has a limit for each day
      try {
        MailApp.sendEmail({ to: mail.to.join(','), subject: mail.subject, body: mail.text, htmlBody: mail.html, name: 'Oromo Resource Centre' });
        memory.put(mail.id, 'sent', 21600);
      } catch (error) {
        failed.push({ id: mail.id, problem: String(error.message || error) });
        continue;
      }
    }
    sent.push(mail.id);
  }
  return { sent: sent, failed: failed, left: MailApp.getRemainingDailyQuota() };
}

function doGet() {
  return ContentService.createTextOutput('This is the right address. Copy it, and paste it into the window on oromorc.org.');
}
