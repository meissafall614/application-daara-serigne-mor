import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChoiceSheet } from '@/components/ui/ChoiceSheet';
import { Chip, ChipTone } from '@/components/ui/Chip';
import { CoverImage } from '@/components/ui/CoverImage';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { ErrorState } from '@/components/ui/ErrorState';
import type { IconName } from '@/components/ui/icon';
import { LoadingState } from '@/components/ui/LoadingState';
import { MarkdownText } from '@/components/ui/MarkdownText';
import { Screen } from '@/components/ui/Screen';
import { useEvent } from '@/features/events/api';
import { useFavorites } from '@/features/favorites/api';
import { REMINDER_OFFSETS } from '@/features/reminders/offsets';
import { useEventReminder } from '@/features/reminders/useEventReminder';
import { mediaUrl } from '@/services/config';
import { colors, spacing } from '@/theme';
import type { EventStatus } from '@/types/api';
import { dakarClock } from '@/utils/dakar-time';
import { formatLongDate, formatTime } from '@/utils/format';
import { localize } from '@/utils/localize';
import { openMap } from '@/utils/maps';
import { shareContent } from '@/utils/share';

const STATUS_TONE: Record<EventStatus, ChipTone> = {
  upcoming: 'primary',
  ongoing: 'success',
  finished: 'neutral',
  cancelled: 'danger',
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function InfoRow({ icon, label, children }: { icon: IconName; label: string; children: React.ReactNode }) {
  return (
    <View style={styles.info}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.flex}>
        <AppText variant="caption" color={colors.textSecondary}>
          {label}
        </AppText>
        {children}
      </View>
    </View>
  );
}

export default function EventDetailScreen() {
  const { t, i18n } = useTranslation();
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = Number(rawId);

  const query = useEvent(id);
  const event = query.data;
  const favorites = useFavorites('event');
  const reminder = useEventReminder(event);

  if (!event) {
    return (
      <Screen>
        <AppHeader showBack />
        {query.isPending ? <LoadingState /> : <ErrorState error={query.error} onRetry={() => void query.refetch()} />}
      </Screen>
    );
  }

  const language = i18n.language;
  const title = localize(event.title, language);
  const description = localize(event.description, language);
  const start = new Date(event.startsAt);
  const end = event.endsAt ? new Date(event.endsAt) : null;
  const sameDay = !end || dakarClock(start).date === dakarClock(end).date;
  const dateLine = capitalize(formatLongDate(start, language));
  const timeLine = !end
    ? formatTime(start, language)
    : sameDay
      ? `${formatTime(start, language)} – ${formatTime(end, language)}`
      : `${formatTime(start, language)} → ${capitalize(formatLongDate(end, language))}, ${formatTime(end, language)}`;

  const active = event.eventStatus === 'upcoming' || event.eventStatus === 'ongoing';
  const isFavorite = favorites.isFavorite(event.id);
  const reminderLabel = reminder.reminder
    ? t('eventDetail.reminderSet', { offset: t(`eventDetail.offsets.m${reminder.reminder.offsetMinutes}`) })
    : '';

  return (
    <Screen>
      <AppHeader
        showBack
        title={title}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.share')}
            hitSlop={8}
            onPress={() =>
              void shareContent({
                title,
                message: `${title}\n${dateLine} · ${formatTime(start, language)}\n${event.locationName}`,
              })
            }
          >
            <Ionicons name="share-outline" size={24} color={colors.primary} />
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        <CoverImage uri={mediaUrl(event.posterUrl)} icon="calendar" style={styles.poster} />

        <View style={styles.body}>
          <Chip label={t(`events.status.${event.eventStatus}`)} tone={STATUS_TONE[event.eventStatus]} />
          <AppText variant="display" weight="bold" color={colors.primaryDark}>
            {title}
          </AppText>

          {event.eventStatus === 'cancelled' && <ErrorBanner message={t('eventDetail.cancelledBanner')} />}
          {event.eventStatus === 'finished' && (
            <AppText color={colors.textSecondary}>{t('eventDetail.finishedBanner')}</AppText>
          )}

          <InfoRow icon="calendar-outline" label={t('eventDetail.when')}>
            <AppText weight="semibold">{dateLine}</AppText>
            <AppText color={colors.textSecondary}>{timeLine}</AppText>
          </InfoRow>

          <InfoRow icon="location-outline" label={t('eventDetail.where')}>
            <AppText weight="semibold">{event.locationName}</AppText>
            {event.latitude !== null && event.longitude !== null && (
              <Pressable
                accessibilityRole="link"
                hitSlop={8}
                onPress={() => void openMap(event.latitude!, event.longitude!, event.locationName)}
              >
                <AppText weight="semibold" color={colors.primary} style={styles.link}>
                  {t('eventDetail.seeOnMap')}
                </AppText>
              </Pressable>
            )}
          </InfoRow>

          {description ? (
            <View style={styles.about}>
              <AppText variant="subtitle" weight="bold" color={colors.primaryDark}>
                {t('eventDetail.about')}
              </AppText>
              <MarkdownText>{description}</MarkdownText>
            </View>
          ) : null}

          {active && reminder.reminder && (
            <Card style={styles.reminder}>
              <Ionicons name="notifications" size={22} color={colors.primary} />
              <AppText weight="semibold" style={styles.flex}>
                {reminderLabel}
              </AppText>
            </Card>
          )}

          <View style={styles.actions}>
            {active &&
              (reminder.reminder ? (
                <SecondaryButton
                  title={t('eventDetail.removeReminder')}
                  onPress={() => void reminder.clear()}
                  loading={reminder.busy}
                />
              ) : (
                <PrimaryButton
                  title={t('eventDetail.addReminder')}
                  onPress={reminder.openPicker}
                  loading={reminder.busy}
                />
              ))}

            <SecondaryButton
              title={isFavorite ? t('favorites.remove') : t('favorites.add')}
              onPress={() => favorites.toggle(event.id)}
            />
          </View>
        </View>
      </ScrollView>

      <ChoiceSheet
        visible={reminder.pickerOpen}
        title={t('eventDetail.reminderPickTitle')}
        options={REMINDER_OFFSETS.map((offset) => ({
          key: String(offset),
          label: t(`eventDetail.offsets.m${offset}`),
          disabled: !reminder.available.includes(offset),
        }))}
        onSelect={(key) => void reminder.choose(Number(key))}
        onClose={reminder.closePicker}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl },
  poster: { width: '100%', aspectRatio: 16 / 9 },
  body: { padding: spacing.lg, gap: spacing.md },
  flex: { flex: 1 },
  info: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  link: { textDecorationLine: 'underline', marginTop: spacing.xs },
  about: { gap: spacing.sm },
  reminder: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
});
