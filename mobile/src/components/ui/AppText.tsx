import { useTranslation } from 'react-i18next';
import { Text, TextProps } from 'react-native';
import { colors, FontWeight, fontSizes, getFontFamily, TextVariant } from '@/theme';

type Props = TextProps & {
  variant?: TextVariant;
  weight?: FontWeight;
  color?: string;
};

export function AppText({
  variant = 'body',
  weight = 'regular',
  color = colors.text,
  style,
  ...rest
}: Props) {
  const { i18n } = useTranslation();
  const size = fontSizes[variant];

  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: getFontFamily(i18n.language, weight),
          fontSize: size,
          lineHeight: Math.round(size * 1.5),
          color,
        },
        style,
      ]}
    />
  );
}
