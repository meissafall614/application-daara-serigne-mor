/** Délais proposés avant le début d'un événement, en minutes. */
export const REMINDER_OFFSETS = [1440, 180, 60, 30] as const;
export type ReminderOffset = (typeof REMINDER_OFFSETS)[number];

/** Délais encore possibles : le rappel doit tomber au moins une minute dans le futur. */
export function availableOffsets(startsAt: Date, now: Date = new Date()): ReminderOffset[] {
  return REMINDER_OFFSETS.filter((offset) => startsAt.getTime() - offset * 60_000 > now.getTime() + 60_000);
}
