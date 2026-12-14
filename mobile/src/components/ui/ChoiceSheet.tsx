import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { colors, radius, spacing } from '@/theme';
import { AppText } from './AppText';

type Option = { key: string; label: string; disabled?: boolean };

type Props = {
  visible: boolean;
  title: string;
  options: Option[];
  onSelect: (key: string) => void;
  onClose: () => void;
};

/** Menu qui monte du bas de l'écran pour choisir parmi quelques options. */
export function ChoiceSheet({ visible, title, options, onSelect, onClose }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t('common.cancel')} />

        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
          <AppText variant="subtitle" weight="bold" color={colors.primaryDark} style={styles.title}>
            {title}
          </AppText>

          {options.map((option) => (
            <Pressable
              key={option.key}
              accessibilityRole="button"
              accessibilityState={{ disabled: !!option.disabled }}
              disabled={option.disabled}
              onPress={() => onSelect(option.key)}
              style={({ pressed }) => [styles.option, pressed && styles.pressed, option.disabled && styles.disabled]}
            >
              <AppText weight="semibold" color={option.disabled ? colors.textSecondary : colors.text}>
                {option.label}
              </AppText>
            </Pressable>
          ))}

          <Pressable accessibilityRole="button" onPress={onClose} style={[styles.option, styles.cancel]}>
            <AppText weight="semibold" color={colors.primary}>
              {t('common.cancel')}
            </AppText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.md,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.white,
    gap: spacing.xs,
  },
  title: { textAlign: 'center', paddingBottom: spacing.sm },
  option: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.md,
  },
  pressed: { backgroundColor: colors.primaryLight },
  disabled: { opacity: 0.5 },
  cancel: { marginTop: spacing.xs, borderWidth: 1, borderColor: colors.border },
});
