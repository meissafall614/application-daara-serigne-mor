import { Ionicons } from '@expo/vector-icons';
import { Children, ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import type { IconName } from '@/components/ui/icon';
import { colors, radius, spacing } from '@/theme';
import { chevronForward } from '@/utils/rtl';

type SectionProps = { title?: string; footer?: string; children: ReactNode };

export function SettingsSection({ title, footer, children }: SectionProps) {
  const rows = Children.toArray(children); // ignore les lignes absentes (false / null)
  if (!rows.length && !footer) return null;

  return (
    <View style={styles.section}>
      {title ? (
        <AppText variant="caption" weight="bold" color={colors.textSecondary} style={styles.title}>
          {title.toUpperCase()}
        </AppText>
      ) : null}

      {rows.length > 0 && (
        <Card>
          {rows.map((row, index) => (
            <View key={index}>
              {index > 0 && <View style={styles.divider} />}
              {row}
            </View>
          ))}
        </Card>
      )}

      {footer ? (
        <AppText variant="caption" color={colors.textSecondary} style={styles.footer}>
          {footer}
        </AppText>
      ) : null}
    </View>
  );
}

type RowProps = {
  icon?: IconName;
  label: string;
  value?: string;
  valueColor?: string;
  badge?: number | null;
  destructive?: boolean;
  onPress?: () => void;
};

export function SettingsRow({ icon, label, value, valueColor, badge, destructive, onPress }: RowProps) {
  const tint = destructive ? colors.error : colors.primary;

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {icon && (
        <View style={[styles.icon, destructive && styles.iconDanger]}>
          <Ionicons name={icon} size={20} color={tint} />
        </View>
      )}
      <AppText weight="semibold" color={destructive ? colors.error : colors.text} style={styles.label}>
        {label}
      </AppText>

      {value ? (
        <AppText variant="caption" weight="semibold" color={valueColor ?? colors.textSecondary}>
          {value}
        </AppText>
      ) : null}

      {badge ? (
        <View style={styles.badge}>
          <AppText variant="caption" weight="bold" color={colors.white}>
            {badge > 99 ? '99+' : badge}
          </AppText>
        </View>
      ) : null}

      {onPress && !destructive && <Ionicons name={chevronForward()} size={18} color={colors.textSecondary} />}
    </Pressable>
  );
}

type SwitchProps = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
};

export function SettingsSwitchRow({ label, value, onValueChange, disabled }: SwitchProps) {
  return (
    <View style={styles.row}>
      <AppText weight="semibold" style={styles.label}>
        {label}
      </AppText>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.white}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  title: { paddingHorizontal: spacing.xs },
  footer: { paddingHorizontal: spacing.xs },
  divider: { height: 1, backgroundColor: colors.border, marginStart: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  pressed: { backgroundColor: colors.cream },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDanger: { backgroundColor: '#FBEAEA' },
  label: { flex: 1 },
  badge: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
