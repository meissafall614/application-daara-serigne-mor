export const fontSizes = {
  caption: 12,
  body: 14,
  subtitle: 16,
  title: 22,
  display: 28,
} as const;

export type TextVariant = keyof typeof fontSizes;
export type FontWeight = 'regular' | 'semibold' | 'bold';

const families = {
  latin: {
    regular: 'Inter_400Regular',
    semibold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
  },
  arabic: {
    regular: 'NotoSansArabic_400Regular',
    semibold: 'NotoSansArabic_600SemiBold',
    bold: 'NotoSansArabic_700Bold',
  },
} as const;

/** Police Inter pour le français, Noto Sans Arabic pour l'arabe. */
export function getFontFamily(language: string, weight: FontWeight): string {
  return (language === 'ar' ? families.arabic : families.latin)[weight];
}
