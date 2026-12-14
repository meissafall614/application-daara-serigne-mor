import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';
import type { IconName } from './icon';

type Props = {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  children: ReactNode;
};

export function SideAction({ icon, label, onPress, color = colors.textSecondary, children }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.flex}>{children}</View>
      <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={onPress} style={styles.action}>
        <Ionicons name={icon} size={22} color={color} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  action: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
});
