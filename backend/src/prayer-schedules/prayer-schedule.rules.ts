import { BadRequestException } from '@nestjs/common';
import { PRAYER_ORDER, PrayerName } from './enums/prayer-name.enum.js';

export interface PrayerTimeInput {
  prayer: PrayerName;
  time: string; // HH:mm
}

/** Exige les six horaires, sans doublon, en ordre chronologique. Retourne la liste triée. */
export function normalizeTimes(times: PrayerTimeInput[]): PrayerTimeInput[] {
  const byPrayer = new Map<PrayerName, string>();
  for (const { prayer, time } of times) {
    if (byPrayer.has(prayer)) throw new BadRequestException(`Horaire en double : ${prayer}`);
    byPrayer.set(prayer, time);
  }

  const missing = PRAYER_ORDER.filter((prayer) => !byPrayer.has(prayer));
  if (missing.length) {
    throw new BadRequestException(`Horaires manquants : ${missing.join(', ')}`);
  }

  const sorted = PRAYER_ORDER.map((prayer) => ({ prayer, time: byPrayer.get(prayer)! }));
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].time <= sorted[i - 1].time) {
      throw new BadRequestException(
        `Les horaires doivent suivre l'ordre de la journée (${sorted[i - 1].prayer} ${sorted[i - 1].time}, puis ${sorted[i].prayer} ${sorted[i].time})`,
      );
    }
  }
  return sorted;
}

/** Dates au format AAAA-MM-JJ : fin >= début, durée maximale de 366 jours. */
export function assertValidPeriod(startDate: string, endDate: string): void {
  const days = (Date.parse(endDate) - Date.parse(startDate)) / 86_400_000;
  if (Number.isNaN(days) || days < 0) {
    throw new BadRequestException(
      'La date de fin doit être postérieure ou égale à la date de début',
    );
  }
  if (days > 365) {
    throw new BadRequestException('Un calendrier ne peut pas dépasser 366 jours');
  }
}

export function defaultTitle(startDate: string, endDate: string): string {
  const fr = (d: string) => d.split('-').reverse().join('/');
  return `Du ${fr(startDate)} au ${fr(endDate)}`;
}
