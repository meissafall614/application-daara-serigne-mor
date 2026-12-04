import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { SecondaryButton } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { apiFetch } from '@/services/api';
import { colors, radius, spacing } from '@/theme';

type HealthResponse = { status: string; database: 'up' | 'down' };

export default function HomeScreen() {
  const { t } = useTranslation();
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => apiFetch<HealthResponse>('/health'),
    retry: false,
  });

  const statusText = health.isPending
    ? t('home.api.checking')
    : health.isError
      ? t('home.api.offline')
      : t('home.api.online');

  const statusColor = health.isError
    ? colors.error
    : health.isPending
      ? colors.textSecondary
      : colors.success;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <AppText variant="display" weight="bold" color={colors.white}>
            {t('home.greeting')}
          </AppText>
          <View style={styles.goldLine} />
          <AppText color={colors.white}>{t('home.welcome')}</AppText>
        </View>

        <View style={styles.card}>
          <AppText variant="subtitle" weight="semibold">
            {t('home.api.title')}
          </AppText>
          <AppText weight="semibold" color={statusColor}>
            {statusText}
          </AppText>
          {health.isError && (
            <SecondaryButton
              title={t('common.retry')}
              onPress={() => {
                void health.refetch();
              }}
            />
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  goldLine: { width: 48, height: 3, borderRadius: 2, backgroundColor: colors.gold },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
});
