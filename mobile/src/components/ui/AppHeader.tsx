import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';
import { chevronBack } from '@/utils/rtl';
import { AppText } from './AppText';

type Props = {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  right?: ReactNode;
};

export function AppHeader({ title, showBack, onBack, right }: Props) {
  const router = useRouter();
  const { t } = useTranslation();

  const goBack = () => {
    if (onBack) onBack();
    else if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        {showBack && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            hitSlop={8}
            onPress={goBack}
          >
            <Ionicons name={chevronBack()} size={26} color={colors.text} />
          </Pressable>
        )}
      </View>

      <AppText variant="subtitle" weight="bold" numberOfLines={1} style={styles.title}>
        {title ?? ''}
      </AppText>

      <View style={[styles.side, styles.sideEnd]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  side: { width: 48, justifyContent: 'center' },
  sideEnd: { alignItems: 'flex-end' },
  title: { flex: 1, textAlign: 'center' },
});
