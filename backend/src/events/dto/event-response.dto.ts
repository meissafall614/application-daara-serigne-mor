import { CalendarEvent } from '../entities/calendar-event.entity.js';

export function toPublicEvent(e: CalendarEvent) {
  return {
    id: e.id,
    type: e.type,
    title: e.title,
    description: e.description,
    startsAt: e.startsAt,
    endsAt: e.endsAt,
    locationName: e.locationName,
    latitude: e.latitude,
    longitude: e.longitude,
    eventStatus: e.eventStatus,
    posterUrl: e.posterId ? `/files/${e.posterId}` : null,
  };
}

export function toStaffEvent(e: CalendarEvent) {
  return {
    ...toPublicEvent(e),
    status: e.status,
    posterId: e.posterId,
    createdById: e.createdById,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  };
}
