import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { I18nManager, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors, getFontFamily, radius, spacing } from '@/theme';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
  onSubmitEditing?: () => void;
};

export function SearchInput({ value, onChangeText, placeholder, onFilterPress, onSubmitEditing }: Props) {
  const { t, i18n } = useTranslation();

  return (
    <View style={styles.row}>
      <View style={styles.field}>
        <Ionicons name="search" size={18} color={colors.textSecondary} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmitEditing}
          placeholder={placeholder ?? t('search.placeholder')}
          placeholderTextColor={colors.textSecondary}
          returnKeyType="search"
          autoCorrect={false}
          style={[
            styles.input,
            {
              fontFamily: getFontFamily(i18n.language, 'regular'),
              textAlign: I18nManager.isRTL ? 'right' : 'left',
            },
          ]}
        />
        {value.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('search.clear')}
            hitSlop={8}
            onPress={() => onChangeText('')}
          >
            <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>

      {onFilterPress && (
        <Pressable accessibilityRole="button" hitSlop={8} onPress={onFilterPress} style={styles.filter}>
          <Ionicons name="options-outline" size={22} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  input: { flex: 1, fontSize: 14, color: colors.text, paddingVertical: 0 },
  filter: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
