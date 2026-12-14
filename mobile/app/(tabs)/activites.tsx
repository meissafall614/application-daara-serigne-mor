import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AnnouncementsList } from '@/components/activities/AnnouncementsList';
import { EventsList } from '@/components/activities/EventsList';
import { AppHeader } from '@/components/ui/AppHeader';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { spacing } from '@/theme';

type Tab = 'events' | 'announcements';

export default function ActivitiesScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(params.tab === 'announcements' ? 'announcements' : 'events');

  // Une notification d'annonce ouvre directement le bon volet
  useEffect(() => {
    if (params.tab === 'announcements' || params.tab === 'events') setTab(params.tab);
  }, [params.tab]);

  return (
    <Screen>
      <AppHeader title={t('tabs.activities')} />
      <View style={styles.switch}>
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { value: 'events', label: t('activities.events') },
            { value: 'announcements', label: t('activities.announcements') },
          ]}
        />
      </View>
      {tab === 'events' ? <EventsList /> : <AnnouncementsList />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  switch: { paddingHorizontal: spacing.md, paddingTop: spacing.md },
});
