import Constants, { ExecutionEnvironment } from 'expo-constants';
import { ComponentType, forwardRef, useImperativeHandle, useRef } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '@/theme';

// react-native-pdf est un module natif : absent d'Expo Go, présent dans un development build.
let NativePdf: ComponentType<any> | null = null;
if (Constants.executionEnvironment !== ExecutionEnvironment.StoreClient) {
  try {
    NativePdf = (require('react-native-pdf') as { default: ComponentType<any> }).default;
  } catch {
    NativePdf = null;
  }
}

export const isPdfViewerAvailable = NativePdf !== null;

export interface PdfViewerHandle {
  goToPage: (page: number) => void;
}

type Props = {
  /** URL https ou fichier local (file://). */
  uri: string;
  scale: number;
  onLoadComplete: (pages: number) => void;
  onPageChanged: (page: number, pages: number) => void;
  onError: (error: unknown) => void;
};

export const PdfViewer = forwardRef<PdfViewerHandle, Props>(function PdfViewer(
  { uri, scale, onLoadComplete, onPageChanged, onError },
  handle,
) {
  const pdfRef = useRef<{ setPage: (page: number) => void } | null>(null);
  useImperativeHandle(handle, () => ({ goToPage: (page) => pdfRef.current?.setPage(page) }), []);

  if (!NativePdf) return null;
  const Pdf = NativePdf;

  return (
    <Pdf
      ref={pdfRef}
      source={{ uri, cache: true }}
      style={styles.pdf}
      scale={scale}
      minScale={1}
      maxScale={4}
      spacing={8}
      fitPolicy={0}
      enableDoubleTapZoom
      trustAllCerts={false}
      renderActivityIndicator={() => <ActivityIndicator size="large" color={colors.primary} />}
      onLoadComplete={(pages: number) => onLoadComplete(pages)}
      onPageChanged={(page: number, pages: number) => onPageChanged(page, pages)}
      onError={onError}
    />
  );
});

const styles = StyleSheet.create({
  pdf: { flex: 1, backgroundColor: '#E9ECE9' },
});
