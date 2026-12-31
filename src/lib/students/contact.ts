// How the centre writes to a family: an email in Gmail or a message in WhatsApp, finished and ready to send.

/** Gmail account the family emails open in (it must be signed in in this browser). */
export const SEND_FROM = 'orcmasjid@gmail.com';

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
export const validEmail = (e: string) => EMAIL_RE.test(e.trim()) && !/\.@|@\./.test(e);

const titleCase = (s: string) => s.trim().toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
export const firstNameOf = (name = '') => titleCase(name.trim().split(/\s+/)[0]);

export const joinNames = (names: string[]) =>
  names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

const gmail = (who: string, subject: string, body: string) =>
  `https://mail.google.com/mail/?authuser=${encodeURIComponent(SEND_FROM)}&view=cm&fs=1&${who}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const gmailLink = (to: string[], subject: string, body: string) => gmail(`to=${encodeURIComponent(to.join(','))}`, subject, body);

/** Everyone goes on Bcc, so no family sees anyone else's email address. */
export const gmailBroadcastLink = (bcc: string[], subject: string, body: string) => gmail(`bcc=${encodeURIComponent(bcc.join(','))}`, subject, body);

/** A mobile number the way WhatsApp wants it. Empty when it is not clear which country it is from. */
const whatsAppNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  if (/^(0|61|0061)?4\d{8}$/.test(digits)) return `61${digits.slice(-9)}`;
  return /^\s*\+/.test(phone) && digits.length > 7 ? digits : '';
};

/** WhatsApp can open the chat with this number by itself. */
export const hasWhatsApp = (phone: string) => Boolean(whatsAppNumber(phone));

/** Opens WhatsApp with the message. Without a number, the sender chooses who gets it. */
export const whatsAppLink = (text: string, phone = '') => `https://wa.me/${whatsAppNumber(phone)}?text=${encodeURIComponent(text)}`;
