import { ReactNode } from 'react';
import { Pressable, StyleProp, TextStyle } from 'react-native';
import { colors } from '@/theme';
import { AppText } from './AppText';

type Props = {
  children: ReactNode;
  onPress: () => void;
  color?: string;
  style?: StyleProp<TextStyle>;
};

export function LinkText({ children, onPress, color = colors.primary, style }: Props) {
  return (
    <Pressable accessibilityRole="link" hitSlop={8} onPress={onPress}>
      <AppText weight="semibold" color={color} style={[{ textDecorationLine: 'underline' }, style]}>
        {children}
      </AppText>
    </Pressable>
  );
}
