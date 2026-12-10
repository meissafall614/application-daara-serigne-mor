import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BrochureCard } from '@/components/cards/BrochureCard';
import { EventCard } from '@/components/cards/EventCard';
import { PrayerCard } from '@/components/cards/PrayerCard';
import { VideoCard } from '@/components/cards/VideoCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { SearchInput } from '@/components/ui/SearchInput';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TextField } from '@/components/ui/TextField';
import { authApi } from '@/services/auth.api';
import { ApiError } from '@/services/http';
import { useAuthStore } from '@/store/auth.store';
import { colors, spacing } from '@/theme';
import type { BrochureItem, EventItem, VideoItem } from '@/types/api';

const brochure: BrochureItem = {
  id: 1,
  title: 'Brochure N°1',
  description: null,
  language: 'fr',
  pageCount: 24,
  publishedAt: '2026-11-12T10:00:00Z',
  downloadCount: 12,
  category: { id: 1, slug: 'brochures', name: { fr: 'Brochures N°1 à N°6', ar: 'الكتيبات' } },
  coverUrl: null,
  fileUrl: '/files/1',
  downloadUrl: '/brochures/1/download',
};

const video: VideoItem = {
  id: 1,
  title: 'Les enseignements de Serigne Mor Diop',
  description: null,
  language: 'fr',
  source: 'upload',
  durationSeconds: 754,
  publishedAt: '2026-11-12T10:00:00Z',
  category: { id: 2, slug: 'enseignements', name: { fr: 'Enseignements', ar: 'التعاليم' } },
  playbackUrl: '/files/3',
  provider: null,
  embedUrl: null,
  thumbnailUrl: null,
};

const eventBase: EventItem = {
  id: 1,
  type: 'gamou',
  title: { fr: 'Gamou Annuel', ar: 'المولد السنوي' },
  description: null,
  startsAt: '2026-12-20T10:00:00Z',
  endsAt: '2026-12-21T06:00:00Z',
  locationName: 'Dakar',
  latitude: null,
  longitude: null,
  eventStatus: 'upcoming',
  posterUrl: null,
};

export default function ComponentsGallery() {
  if (!__DEV__) return <Redirect href="/" />;

  const status = useAuthStore((state) => state.status);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [log, setLog] = useState('');

  const callMe = async () => {
    try {
      const user = await authApi.me();
      setLog(`OK : ${user.email}`);
    } catch (error) {
      setLog(error instanceof ApiError ? `Erreur ${error.status} : ${error.message}` : String(error));
    }
  };

  const callMeFiveTimes = async () => {
    const results = await Promise.allSettled(Array.from({ length: 5 }, () => authApi.me()));
    const ok = results.filter((r) => r.status === 'fulfilled').length;
    setLog(`${ok}/5 appels simultanés réussis (statut : ${useAuthStore.getState().status})`);
  };

  return (
    <Screen>
      <AppHeader title="Composants" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        <SectionHeader title="Session" />
        <AppText color={colors.textSecondary}>Statut : {status}</AppText>
        <SecondaryButton title="Appel protégé (/auth/me)" onPress={callMe} />
        <SecondaryButton title="5 appels simultanés" onPress={callMeFiveTimes} />
        {log ? <AppText>{log}</AppText> : null}

        <SectionHeader title="Boutons et champs" actionLabel="Voir tout" onActionPress={() => {}} />
        <PrimaryButton title="Principal" onPress={() => {}} />
        <PrimaryButton title="Chargement" onPress={() => {}} loading />
        <PrimaryButton title="Désactivé" onPress={() => {}} disabled />
        <SecondaryButton title="Secondaire" onPress={() => {}} />
        <TextField label="Nom complet" icon="person-outline" value={name} onChangeText={setName} />
        <TextField label="Mot de passe" icon="lock-closed-outline" secureToggle value="secret123" error="Message d'erreur" />
        <SearchInput value={search} onChangeText={setSearch} onFilterPress={() => {}} />
        <ErrorBanner message="Message d'erreur global" />

        <SectionHeader title="Brochures" />
        <View style={styles.grid}>
          <BrochureCard
            brochure={brochure}
            style={styles.gridItem}
            isFavorite={favorite}
            onToggleFavorite={() => setFavorite((value) => !value)}
            onPress={() => {}}
          />
          <BrochureCard brochure={{ ...brochure, id: 2, title: 'Lakhdari en arabe', language: 'ar' }} style={styles.gridItem} onPress={() => {}} />
        </View>
        <BrochureCard brochure={brochure} variant="row" onPress={() => {}} onToggleFavorite={() => {}} />

        <SectionHeader title="Vidéos" />
        <VideoCard video={video} onPress={() => {}} />

        <SectionHeader title="Événements" />
        <EventCard event={eventBase} onPress={() => {}} />
        <EventCard event={{ ...eventBase, id: 2, eventStatus: 'ongoing', title: { fr: 'Conférence religieuse' } }} />
        <EventCard event={{ ...eventBase, id: 3, eventStatus: 'finished', title: { fr: 'Cérémonie passée' } }} />
        <EventCard event={{ ...eventBase, id: 4, eventStatus: 'cancelled', title: { fr: 'Réunion annulée' } }} />

        <SectionHeader title="Horaires de prières" />
        <PrayerCard prayer="fajar" time="06:07" isPast />
        <PrayerCard prayer="sobha" time="06:22" isPast />
        <PrayerCard prayer="tisbar" time="14:15" isNext />
        <PrayerCard prayer="takoussane" time="16:45" />

        <SectionHeader title="États" />
        <LoadingState />
        <EmptyState actionLabel="Actualiser" onAction={() => {}} />
        <ErrorState error={new ApiError(0, 'offline')} onRetry={() => {}} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  grid: { flexDirection: 'row', gap: spacing.md },
  gridItem: { flex: 1 },
});
