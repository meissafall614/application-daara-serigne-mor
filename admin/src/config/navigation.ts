import {
  BookOpen,
  CalendarDays,
  Clock,
  History,
  LayoutDashboard,
  type LucideIcon,
  Megaphone,
  ScrollText,
  Settings,
  ShieldCheck,
  Tags,
  Users,
  Video,
} from 'lucide-react';

export type NavItem = { to: string; label: string; icon: LucideIcon };
export type NavGroup = { label: string; items: NavItem[] };

export const navigationGroups: NavGroup[] = [
  {
    label: 'Général',
    items: [{ to: '/', label: 'Tableau de bord', icon: LayoutDashboard }],
  },
  {
    label: 'Contenus',
    items: [
      { to: '/brochures', label: 'Brochures', icon: BookOpen },
      { to: '/categories', label: 'Catégories', icon: Tags },
      { to: '/horaires-prieres', label: 'Horaires de prières', icon: Clock },
      { to: '/videos', label: 'Vidéos', icon: Video },
      { to: '/biographie', label: 'Biographie', icon: ScrollText },
      { to: '/evenements', label: 'Événements', icon: CalendarDays },
      { to: '/annonces', label: 'Annonces et notifications', icon: Megaphone },
    ],
  },
  {
    label: 'Communauté',
    items: [
      { to: '/membres', label: 'Membres', icon: Users },
      { to: '/administrateurs', label: 'Administrateurs et éditeurs', icon: ShieldCheck },
    ],
  },
  {
    label: 'Système',
    items: [
      { to: '/parametres', label: 'Paramètres', icon: Settings },
      { to: '/journal', label: "Journal d'activité", icon: History },
    ],
  },
];

export const allNavItems: NavItem[] = navigationGroups.flatMap((g) => g.items);
