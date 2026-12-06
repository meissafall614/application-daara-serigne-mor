import { BadRequestException } from '@nestjs/common';
import { EventStatus } from './enums/event.enums.js';

/** Durée supposée d'un événement sans date de fin. */
export const DEFAULT_EVENT_DURATION_HOURS = 3;

const HOUR_MS = 3_600_000;
const MAX_DURATION_DAYS = 30;

export type TimeBasedStatus = EventStatus.UPCOMING | EventStatus.ONGOING | EventStatus.FINISHED;

export function effectiveEnd(startsAt: Date, endsAt: Date | null): Date {
  return endsAt ?? new Date(startsAt.getTime() + DEFAULT_EVENT_DURATION_HOURS * HOUR_MS);
}

/** Statut déduit des dates (l'annulation, elle, est manuelle). */
export function computeEventStatus(
  startsAt: Date,
  endsAt: Date | null,
  now: Date,
): TimeBasedStatus {
  if (now < startsAt) return EventStatus.UPCOMING;
  if (now < effectiveEnd(startsAt, endsAt)) return EventStatus.ONGOING;
  return EventStatus.FINISHED;
}

export function assertValidDates(startsAt: Date, endsAt: Date | null): void {
  if (Number.isNaN(startsAt.getTime())) throw new BadRequestException('Date de début invalide');
  if (!endsAt) return;
  if (Number.isNaN(endsAt.getTime())) throw new BadRequestException('Date de fin invalide');
  if (endsAt <= startsAt) {
    throw new BadRequestException('La date de fin doit être postérieure à la date de début');
  }
  if (endsAt.getTime() - startsAt.getTime() > MAX_DURATION_DAYS * 24 * HOUR_MS) {
    throw new BadRequestException(`Un événement ne peut pas durer plus de ${MAX_DURATION_DAYS} jours`);
  }
}

/** Latitude et longitude vont ensemble : les deux ou aucune. */
export function assertCoordinates(latitude: number | null, longitude: number | null): void {
  if ((latitude === null) !== (longitude === null)) {
    throw new BadRequestException('Renseignez la latitude et la longitude ensemble, ou aucune des deux');
  }
}
