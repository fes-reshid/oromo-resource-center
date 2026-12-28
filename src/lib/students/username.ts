// Usernames: up to five letters of the last name + first letter of the first
// name, lower case, letters a-z only. "Ayaan Abdullahi" -> "abdula".
// A last name shorter than five letters is used whole ("Ali" -> "alif").
// If the username is taken, a number is added: abdula2, abdula3, ...

const lettersOnly = (value: string) =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents
    .toLowerCase()
    .replace(/[^a-z]/g, '');

export function baseUsername(firstName: string, lastName: string): string {
  const last = lettersOnly(lastName);
  const first = lettersOnly(firstName);
  // No usable last name: fall back to the first name's first six letters.
  if (!last) return first.slice(0, 6);
  return last.slice(0, 5) + first.slice(0, 1);
}

export function nextFreeUsername(base: string, taken: Set<string>): string {
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}${n}`)) n += 1;
  return `${base}${n}`;
}

// A short, readable first password the family can type, e.g. "huda4827".
// Letters and numbers only, all lower case, so it's easy to type on any keyboard.
const WORDS = ['noor', 'sabr', 'huda', 'iman', 'salam', 'rahma', 'barakah', 'shukr', 'taqwa', 'ilm', 'jannah', 'amaan'];

export function makeFirstPassword(): string {
  const bytes = new Uint32Array(2);
  crypto.getRandomValues(bytes);
  const word = WORDS[bytes[0] % WORDS.length];
  const digits = String(bytes[1] % 10000).padStart(4, '0');
  return `${word}${digits}`;
}
