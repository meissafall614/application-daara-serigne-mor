import { routeForNotification } from './routing';

describe('routeForNotification', () => {
  it('ouvre le détail avec un identifiant', () => {
    expect(routeForNotification({ screen: 'event', id: 7 })).toEqual({
      pathname: '/event/[id]',
      params: { id: '7' },
    });
    expect(routeForNotification({ screen: 'brochure', id: '3' })).toEqual({
      pathname: '/brochure/[id]',
      params: { id: '3' },
    });
  });

  it('retombe sur la liste sans identifiant valide', () => {
    expect(routeForNotification({ screen: 'video' })).toBe('/videos');
    expect(routeForNotification({ screen: 'brochure', id: -2 })).toBe('/bibliotheque');
  });

  it('annonces et horaires', () => {
    expect(routeForNotification({ screen: 'announcement', id: 1 })).toEqual({
      pathname: '/activites',
      params: { tab: 'announcements' },
    });
    expect(routeForNotification({ screen: 'prayer-times' })).toBe('/prayer-times');
  });

  it('ignore les données inconnues', () => {
    expect(routeForNotification({ screen: 'inconnu' })).toBeNull();
    expect(routeForNotification(null)).toBeNull();
  });
});
