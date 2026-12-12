import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { BrochureCard } from '@/components/cards/BrochureCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { removeDownload } from '@/features/downloads/service';
import { toOfflineBrochure, useDownloadsStore } from '@/features/downloads/store';
import { colors, spacing } from '@/theme';
import { formatBytes } from '@/utils/format';

export default function DownloadsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const items = useDownloadsStore((state) => state.items);

  const list = useMemo(
    () => Object.values(items).sort((a, b) => b.downloadedAt.localeCompare(a.downloadedAt)),
    [items],
  );
  const totalBytes = list.reduce((sum, entry) => sum + entry.sizeBytes, 0);

  const confirmRemove = (id: number) =>
    Alert.alert(t('brochure.removeTitle'), t('brochure.removeMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => removeDownload(id) },
    ]);

  return (
    <Screen>
      <AppHeader showBack title={t('downloads.title')} />

      <FlatList
        data={list}
        keyExtractor={(entry) => String(entry.id)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          list.length > 0 ? (
            <AppText variant="caption" color={colors.textSecondary}>
              {t('downloads.used', { size: formatBytes(totalBytes) })}
            </AppText>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            icon="cloud-download-outline"
            title={t('downloads.emptyTitle')}
            description={t('downloads.emptyDescription')}
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <BrochureCard
            variant="row"
            brochure={toOfflineBrochure(item)}
            onPress={() => router.push({ pathname: '/reader/[id]', params: { id: String(item.id) } })}
            trailing={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.delete')}
                hitSlop={8}
                onPress={() => confirmRemove(item.id)}
              >
                <Ionicons name="trash-outline" size={22} color={colors.error} />
              </Pressable>
            }
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.sm, flexGrow: 1 },
  separator: { height: spacing.sm },
});
