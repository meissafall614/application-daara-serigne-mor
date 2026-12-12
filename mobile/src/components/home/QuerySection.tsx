import { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { ErrorState } from '@/components/ui/ErrorState';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { colors, spacing } from '@/theme';

interface QueryLike<T> {
  data: T[] | undefined;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => unknown;
}

type Props<T> = {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
  query: QueryLike<T>;
  children: (items: T[]) => ReactNode;
};

/** Section d'accueil autonome : chargement, erreur avec relance, et masquée quand elle est vide. */
export function QuerySection<T>({ title, actionLabel, onActionPress, query, children }: Props<T>) {
  const { data } = query;
  let body: ReactNode = null;

  if (data && data.length > 0) body = children(data);
  else if (query.isPending) body = <ActivityIndicator color={colors.primary} style={styles.loader} />;
  else if (query.isError) body = <ErrorState error={query.error} onRetry={() => void query.refetch()} />;

  if (!body) return null;

  return (
    <View style={styles.section}>
      <SectionHeader title={title} actionLabel={actionLabel} onActionPress={onActionPress} />
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  loader: { paddingVertical: spacing.lg },
});
