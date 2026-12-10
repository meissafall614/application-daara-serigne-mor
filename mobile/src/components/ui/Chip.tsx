import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';
import { AppText } from './AppText';

export type ChipTone = 'primary' | 'success' | 'neutral' | 'danger' | 'gold';

const TONES: Record<ChipTone, { background: string; text: string }> = {
  primary: { background: colors.primaryLight, text: colors.primary },
  success: { background: '#E3F3EA', text: colors.success },
  neutral: { background: '#EEF0EE', text: colors.textSecondary },
  danger: { background: '#FBEAEA', text: colors.error },
  gold: { background: '#F7EFD6', text: '#8A6D1E' },
};

type Props = { label: string; tone?: ChipTone };

export function Chip({ label, tone = 'primary' }: Props) {
  const palette = TONES[tone];
  return (
    <View style={[styles.chip, { backgroundColor: palette.background }]}>
      <AppText variant="caption" weight="semibold" color={palette.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
  },
});
