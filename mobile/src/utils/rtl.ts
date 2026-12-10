import { I18nManager } from 'react-native';
import type { IconName } from '@/components/ui/icon';

export const isRtl = (): boolean => I18nManager.isRTL;

/** Chevron vers la fin de la ligne (droite en LTR, gauche en RTL). */
export const chevronForward = (): IconName => (I18nManager.isRTL ? 'chevron-back' : 'chevron-forward');

/** Chevron vers le début de la ligne : bouton retour. */
export const chevronBack = (): IconName => (I18nManager.isRTL ? 'chevron-forward' : 'chevron-back');
