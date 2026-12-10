import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';
import { chevronForward } from '@/utils/rtl';
import { AppText } from './AppText';

type Props = {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

export function SectionHeader({ title, actionLabel, onActionPress }: Props) {
  return (
    <View style={styles.row}>
      <AppText variant="title" weight="bold" color={colors.primaryDark} style={styles.title}>
        {title}
      </AppText>
      {actionLabel && onActionPress && (
        <Pressable accessibilityRole="button" hitSlop={8} onPress={onActionPress} style={styles.action}>
          <AppText variant="body" weight="semibold" color={colors.primary}>
            {actionLabel}
          </AppText>
          <Ionicons name={chevronForward()} size={16} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  title: { flexShrink: 1 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
