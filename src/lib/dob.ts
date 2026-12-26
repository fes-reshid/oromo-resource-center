// Date of birth fields are plain text so they always read DD/MM/YYYY,
// regardless of the visitor's browser or system locale.
export const DOB_PLACEHOLDER = 'DD/MM/YYYY';
export const DOB_PATTERN = '\\d{2}/\\d{2}/\\d{4}';

/** Auto-inserts the slashes as the person types digits. */
export const formatDob = (raw: string) => {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  const parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean);
  return parts.join('/');
};
