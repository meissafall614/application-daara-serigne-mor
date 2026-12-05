export enum PermissionCode {
  BACKOFFICE_ACCESS = 'backoffice:access',
  STATS_VIEW = 'stats:view',

  BROCHURE_CREATE = 'brochure:create',
  BROCHURE_UPDATE = 'brochure:update',
  BROCHURE_PUBLISH = 'brochure:publish',
  BROCHURE_DELETE = 'brochure:delete',

  CATEGORY_MANAGE = 'category:manage',

  PRAYER_SCHEDULE_CREATE = 'prayer_schedule:create',
  PRAYER_SCHEDULE_UPDATE = 'prayer_schedule:update',
  PRAYER_SCHEDULE_PUBLISH = 'prayer_schedule:publish',
  PRAYER_SCHEDULE_DELETE = 'prayer_schedule:delete',

  VIDEO_CREATE = 'video:create',
  VIDEO_UPDATE = 'video:update',
  VIDEO_PUBLISH = 'video:publish',
  VIDEO_DELETE = 'video:delete',

  BIOGRAPHY_CREATE = 'biography:create',
  BIOGRAPHY_UPDATE = 'biography:update',
  BIOGRAPHY_PUBLISH = 'biography:publish',
  BIOGRAPHY_DELETE = 'biography:delete',

  EVENT_CREATE = 'event:create',
  EVENT_UPDATE = 'event:update',
  EVENT_PUBLISH = 'event:publish',
  EVENT_DELETE = 'event:delete',

  ANNOUNCEMENT_CREATE = 'announcement:create',
  ANNOUNCEMENT_UPDATE = 'announcement:update',
  ANNOUNCEMENT_PUBLISH = 'announcement:publish',
  ANNOUNCEMENT_DELETE = 'announcement:delete',

  NOTIFICATION_SEND = 'notification:send',

  MEMBER_VIEW = 'member:view',
  MEMBER_MANAGE = 'member:manage',
  STAFF_MANAGE = 'staff:manage',
  ROLE_MANAGE = 'role:manage',
  SETTING_MANAGE = 'setting:manage',
  AUDIT_VIEW = 'audit:view',
}

/** Libellés affichés dans l'écran de gestion des rôles (étape 17). */
export const PERMISSION_DESCRIPTIONS: Record<PermissionCode, string> = {
  [PermissionCode.BACKOFFICE_ACCESS]: 'Accéder au back-office',
  [PermissionCode.STATS_VIEW]: 'Consulter les statistiques',

  [PermissionCode.BROCHURE_CREATE]: 'Ajouter des brochures',
  [PermissionCode.BROCHURE_UPDATE]: 'Modifier les brochures',
  [PermissionCode.BROCHURE_PUBLISH]: 'Valider et publier les brochures',
  [PermissionCode.BROCHURE_DELETE]: 'Archiver et supprimer les brochures',

  [PermissionCode.CATEGORY_MANAGE]: 'Gérer les catégories',

  [PermissionCode.PRAYER_SCHEDULE_CREATE]: 'Créer des calendriers de prières',
  [PermissionCode.PRAYER_SCHEDULE_UPDATE]: 'Modifier les calendriers de prières',
  [PermissionCode.PRAYER_SCHEDULE_PUBLISH]: 'Publier les horaires de prières',
  [PermissionCode.PRAYER_SCHEDULE_DELETE]: 'Archiver et supprimer les calendriers',

  [PermissionCode.VIDEO_CREATE]: 'Ajouter des vidéos',
  [PermissionCode.VIDEO_UPDATE]: 'Modifier les vidéos',
  [PermissionCode.VIDEO_PUBLISH]: 'Publier les vidéos',
  [PermissionCode.VIDEO_DELETE]: 'Archiver et supprimer les vidéos',

  [PermissionCode.BIOGRAPHY_CREATE]: 'Ajouter des contenus historiques',
  [PermissionCode.BIOGRAPHY_UPDATE]: 'Modifier les contenus historiques',
  [PermissionCode.BIOGRAPHY_PUBLISH]: 'Valider et publier la biographie',
  [PermissionCode.BIOGRAPHY_DELETE]: 'Archiver et supprimer les contenus historiques',

  [PermissionCode.EVENT_CREATE]: 'Ajouter des événements',
  [PermissionCode.EVENT_UPDATE]: 'Modifier les événements',
  [PermissionCode.EVENT_PUBLISH]: 'Valider et publier les événements',
  [PermissionCode.EVENT_DELETE]: 'Archiver et supprimer les événements',

  [PermissionCode.ANNOUNCEMENT_CREATE]: 'Préparer des annonces',
  [PermissionCode.ANNOUNCEMENT_UPDATE]: 'Modifier les annonces',
  [PermissionCode.ANNOUNCEMENT_PUBLISH]: 'Valider et publier les annonces',
  [PermissionCode.ANNOUNCEMENT_DELETE]: 'Archiver et supprimer les annonces',

  [PermissionCode.NOTIFICATION_SEND]: 'Envoyer des notifications',

  [PermissionCode.MEMBER_VIEW]: 'Consulter les membres',
  [PermissionCode.MEMBER_MANAGE]: 'Suspendre ou réactiver un compte',
  [PermissionCode.STAFF_MANAGE]: 'Créer des comptes éditeur et modifier les rôles',
  [PermissionCode.ROLE_MANAGE]: 'Gérer les permissions des rôles',
  [PermissionCode.SETTING_MANAGE]: "Modifier les paramètres de l'application",
  [PermissionCode.AUDIT_VIEW]: "Consulter le journal d'activité",
};
