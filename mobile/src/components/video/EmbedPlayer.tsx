import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { buildEmbedSource } from '@/features/videos/embed';
import { colors } from '@/theme';

type Props = { embedUrl: string };

/** YouTube ou Vimeo dans une WebView verrouillée : toute navigation hors de la vidéo est bloquée. */
export function EmbedPlayer({ embedUrl }: Props) {
  const source = buildEmbedSource(embedUrl);
  if (!source) return null;

  return (
    <View style={styles.box}>
      <WebView
        source={{ html: source.html, baseUrl: source.baseUrl }}
        originWhitelist={['https://*', 'about:*']}
        javaScriptEnabled
        domStorageEnabled
        allowsFullscreenVideo
        allowsInlineMediaPlayback
        setSupportMultipleWindows={false}
        mediaPlaybackRequiresUserAction
        style={styles.web}
        onShouldStartLoadWithRequest={(request) => {
          // Les ressources de la vidéo (iframe) passent ; une navigation de la page elle-même est refusée
          if (request.isTopFrame === false) return true;
          return request.url.startsWith('about:') || request.url.startsWith(source.baseUrl);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' },
  web: { flex: 1, backgroundColor: colors.primaryDark },
});
