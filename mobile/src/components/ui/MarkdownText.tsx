import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';
import { InlineSegment, MarkdownBlock, parseBlocks, parseInline } from '@/utils/markdown';
import { AppText } from './AppText';

type Props = { children: string };

function Inline({ text, ...textProps }: { text: string } & Omit<React.ComponentProps<typeof AppText>, 'children'>) {
  const segments: InlineSegment[] = useMemo(() => parseInline(text), [text]);
  return (
    <AppText {...textProps}>
      {segments.map((segment, index) => (
        <AppText
          key={index}
          weight={segment.bold ? 'bold' : textProps.weight}
          style={segment.italic ? { fontStyle: 'italic' } : undefined}
          variant={textProps.variant}
          color={textProps.color}
        >
          {segment.text}
        </AppText>
      ))}
    </AppText>
  );
}

function Block({ block }: { block: MarkdownBlock }) {
  switch (block.kind) {
    case 'heading':
      return (
        <Inline
          text={block.text}
          variant={block.level === 1 ? 'title' : block.level === 2 ? 'subtitle' : 'body'}
          weight="bold"
          color={colors.primaryDark}
        />
      );
    case 'bullet':
      return (
        <View style={styles.item}>
          <AppText color={colors.gold} weight="bold">
            •
          </AppText>
          <Inline text={block.text} style={styles.itemText} />
        </View>
      );
    case 'ordered':
      return (
        <View style={styles.item}>
          <AppText color={colors.primary} weight="bold" style={styles.number}>
            {block.number}.
          </AppText>
          <Inline text={block.text} style={styles.itemText} />
        </View>
      );
    case 'quote':
      return (
        <View style={styles.quote}>
          <Inline text={block.text} color={colors.textSecondary} />
        </View>
      );
    default:
      return <Inline text={block.text} />;
  }
}

/** Texte mis en forme (titres, gras, italique, listes, citations). Jamais de HTML ni de liens. */
export function MarkdownText({ children }: Props) {
  const blocks = useMemo(() => parseBlocks(children), [children]);
  return (
    <View style={styles.root}>
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.sm },
  item: { flexDirection: 'row', gap: spacing.sm },
  itemText: { flex: 1 },
  number: { minWidth: 20 },
  quote: {
    borderStartWidth: 3,
    borderStartColor: colors.gold,
    paddingStart: spacing.md,
  },
});
