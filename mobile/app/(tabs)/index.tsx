import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { AnnouncementCard } from '@/components/cards/AnnouncementCard';
import { BrochureCard } from '@/components/cards/BrochureCard';
import { EventCard } from '@/components/cards/EventCard';
import { VideoCard } from '@/components/cards/VideoCard';
import { HomeHeader } from '@/components/home/HomeHeader';
import { NextPrayerCard } from '@/components/home/NextPrayerCard';
import { QuerySection } from '@/components/home/QuerySection';
import { QuickAccess } from '@/components/home/QuickAccess';
import { AppText } from '@/components/ui/AppText';
import { ErrorState } from '@/components/ui/ErrorState';
import { Screen } from '@/components/ui/Screen';
import { useAnnouncements } from '@/features/announcements/api';
import { useLatestBrochures } from '@/features/brochures/api';
import { useHomeEvents } from '@/features/events/api';
import { useCurrentSchedule } from '@/features/prayers/api';
import { useLatestVideos } from '@/features/videos/api';
import { useNow } from '@/hooks/useNow';
import { useAuthStore } from '@/store/auth.store';
import { colors, spacing } from '@/theme';
import { formatLongDate } from '@/utils/format';

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export default function HomeScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const now = useNow(60_000);
  const [refreshing, setRefreshing] = useState(false);

  const schedule = useCurrentSchedule();
  const brochures = useLatestBrochures(6);
  const videos = useLatestVideos(3);
  const events = useHomeEvents(3);
  const announcements = useAnnouncements(3);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await queryClient.refetchQueries({ queryKey: ['home'] });
    } finally {
      setRefreshing(false);
    }
  };

  const greeting = user
    ? t('home.greetingName', { name: user.fullName.trim().split(/\s+/)[0] })
    : t('home.greeting');

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
      >
        <HomeHeader />

        <View style={styles.greeting}>
          <AppText variant="title" weight="bold" color={colors.primaryDark}>
            {greeting}
          </AppText>
          <AppText color={colors.textSecondary}>{capitalize(formatLongDate(now, i18n.language))}</AppText>
        </View>

        {schedule.isPending ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.white} />
          </View>
        ) : schedule.isError && schedule.data === undefined ? (
          <ErrorState error={schedule.error} onRetry={() => void schedule.refetch()} />
        ) : (
          <NextPrayerCard schedule={schedule.data ?? null} />
        )}

        <QuickAccess />

        <QuerySection
          title={t('home.latestBrochures')}
          actionLabel={t('common.seeAll')}
          onActionPress={() => router.navigate('/bibliotheque')}
          query={brochures}
        >
          {(items) => (
            <FlatList
              horizontal
              data={items}
              keyExtractor={(item) => String(item.id)}
              showsHorizontalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              renderItem={({ item }) => (
                <BrochureCard
                  brochure={item}
                  style={styles.brochure}
                  onPress={() => router.push({ pathname: '/brochure/[id]', params: { id: String(item.id) } })}
                />
              )}
            />
          )}
        </QuerySection>

        <QuerySection
          title={t('home.latestVideos')}
          actionLabel={t('common.seeAll')}
          onActionPress={() => router.push('/videos')}
          query={videos}
        >
          {(items) => (
            <View style={styles.list}>
              {items.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  onPress={() => router.push({ pathname: '/video/[id]', params: { id: String(video.id) } })}
                />
              ))}
            </View>
          )}
        </QuerySection>

        <QuerySection
          title={t('home.upcomingEvents')}
          actionLabel={t('common.seeAll')}
          onActionPress={() => router.navigate('/activites')}
          query={events}
        >
          {(items) => (
            <View style={styles.list}>
              {items.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onPress={() => router.push({ pathname: '/event/[id]', params: { id: String(event.id) } })}
                />
              ))}
            </View>
          )}
        </QuerySection>

        <QuerySection title={t('home.announcements')} query={announcements}>
          {(items) => (
            <View style={styles.list}>
              {items.map((announcement) => (
                <AnnouncementCard key={announcement.id} announcement={announcement} />
              ))}
            </View>
          )}
        </QuerySection>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl },
  greeting: { gap: 2 },
  loading: { padding: spacing.xl, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center' },
  separator: { width: spacing.md },
  brochure: { width: 140 },
  list: { gap: spacing.sm },
});
