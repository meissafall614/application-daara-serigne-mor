import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors } from '@/theme';
import type { IconName } from './icon';

type Props = {
  uri: string | null;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
};

/** Image mise en cache, avec un fond vert et une icône dorée quand il n'y a pas d'image. */
export function CoverImage({ uri, icon = 'book', style }: Props) {
  return (
    <View style={[styles.box, style]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      ) : (
        <Ionicons name={icon} size={30} color={colors.gold} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
