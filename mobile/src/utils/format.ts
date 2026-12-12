const TIME_ZONE = 'Africa/Dakar';

// Chiffres latins en arabe, pour rester cohérent avec les horaires de prières
const locale = (language: string) => (language === 'ar' ? 'ar-u-nu-latn' : 'fr-FR');

function format(date: Date, options: Intl.DateTimeFormatOptions, language: string): string {
  try {
    return new Intl.DateTimeFormat(locale(language), { ...options, timeZone: TIME_ZONE }).format(date);
  } catch {
    return new Intl.DateTimeFormat(locale(language), options).format(date);
  }
}

export function formatDate(iso: string | null | undefined, language: string): string {
  if (!iso) return '';
  return format(new Date(iso), { day: 'numeric', month: 'long', year: 'numeric' }, language);
}

/** « vendredi 4 décembre 2026 » */
export const formatLongDate = (date: Date, language: string) =>
  format(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, language);

export const formatDay = (date: Date, language: string) =>
  format(date, { day: '2-digit' }, language);

export const formatMonthShort = (date: Date, language: string) =>
  format(date, { month: 'short' }, language).replace('.', '').toUpperCase();

export const formatTime = (date: Date, language: string) =>
  format(date, { hour: '2-digit', minute: '2-digit', hour12: false }, language);

/** 754 → "12:34" ; 3725 → "1:02:05" */
export function formatDuration(totalSeconds: number | null | undefined): string | null {
  if (!totalSeconds || totalSeconds < 0) return null;
  const pad = (n: number) => String(n).padStart(2, '0');
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return hours ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
}

/** 1536 → "1.5 Ko" ; 5242880 → "5.0 Mo" */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  const units = ['Ko', 'Mo', 'Go'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value >= 10 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}
