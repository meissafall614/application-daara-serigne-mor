const TIME_ZONE = 'Africa/Dakar';

export interface DakarClock {
  /** AAAA-MM-JJ */
  date: string;
  /** Minutes écoulées depuis minuit. */
  minutes: number;
}

function parts(now: Date, timeZone: string): Intl.DateTimeFormatPart[] {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
}

/** Date et heure à Dakar (UTC toute l'année, donc le repli sur UTC est exact). */
export function dakarClock(now: Date = new Date()): DakarClock {
  let list: Intl.DateTimeFormatPart[];
  try {
    list = parts(now, TIME_ZONE);
  } catch {
    list = parts(now, 'UTC');
  }
  const get = (type: string) => list.find((part) => part.type === type)?.value ?? '0';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')),
  };
}
