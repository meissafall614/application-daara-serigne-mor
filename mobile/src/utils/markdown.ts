export type MarkdownBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'heading'; level: 1 | 2 | 3; text: string }
  | { kind: 'bullet'; text: string }
  | { kind: 'ordered'; number: number; text: string }
  | { kind: 'quote'; text: string };

export interface InlineSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
}

/** Découpe un texte en blocs : titres, listes, citations et paragraphes (les retours à la ligne sont conservés). */
export function parseBlocks(source: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length) {
      blocks.push({ kind: 'paragraph', text: paragraph.join('\n') });
      paragraph = [];
    }
  };

  for (const raw of source.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }

    let match: RegExpExecArray | null;
    if ((match = /^(#{1,3})\s+(.+)$/.exec(line))) {
      flush();
      blocks.push({ kind: 'heading', level: match[1].length as 1 | 2 | 3, text: match[2] });
    } else if ((match = /^[-*•]\s+(.+)$/.exec(line))) {
      flush();
      blocks.push({ kind: 'bullet', text: match[1] });
    } else if ((match = /^(\d+)[.)]\s+(.+)$/.exec(line))) {
      flush();
      blocks.push({ kind: 'ordered', number: Number(match[1]), text: match[2] });
    } else if ((match = /^>\s?(.*)$/.exec(line))) {
      flush();
      blocks.push({ kind: 'quote', text: match[1] });
    } else {
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}

/** **gras** et *italique* ; tout le reste est du texte brut. */
export function parseInline(text: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  const pattern = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text))) {
    if (match.index > last) segments.push({ text: text.slice(last, match.index) });
    if (match[1] !== undefined) segments.push({ text: match[1], bold: true });
    else segments.push({ text: match[2], italic: true });
    last = pattern.lastIndex;
  }
  if (last < text.length) segments.push({ text: text.slice(last) });

  return segments.length ? segments : [{ text }];
}
