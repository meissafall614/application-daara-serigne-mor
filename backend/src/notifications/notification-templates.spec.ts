import { NotificationType } from './enums/notification.enums.js';
import { buildContentNotification } from './notification-templates.js';

describe('buildContentNotification', () => {
  it('brochure : titre fixe, corps = titre du contenu, lien profond', () => {
    const n = buildContentNotification('brochure', 7, { fr: 'Brochure N°1', ar: 'كتيب 1' });
    expect(n.type).toBe(NotificationType.BROCHURE);
    expect(n.title.fr).toBe('Nouvelle brochure');
    expect(n.body).toEqual({ fr: 'Brochure N°1', ar: 'كتيب 1' });
    expect(n.payload).toEqual({ screen: 'brochure', id: 7 });
  });

  it('calendrier de prières : écran dédié', () => {
    const n = buildContentNotification('prayer_schedule', 3, { fr: 'Du 04/12 au 10/12' });
    expect(n.type).toBe(NotificationType.PRAYER_SCHEDULE);
    expect(n.payload.screen).toBe('prayer-times');
  });

  it('annulation d’événement : catégorie « événement » mais type distinct', () => {
    const n = buildContentNotification('event_cancelled', 5, { fr: 'Gamou' });
    expect(n.type).toBe(NotificationType.EVENT_UPDATE);
    expect(n.payload).toEqual({ screen: 'event', id: 5 });
  });
});
