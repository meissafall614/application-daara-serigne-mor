import { Linking, Platform } from 'react-native';

export async function openMap(latitude: number, longitude: number, name: string): Promise<void> {
  const label = encodeURIComponent(name);
  const native =
    Platform.OS === 'ios'
      ? `http://maps.apple.com/?ll=${latitude},${longitude}&q=${label}`
      : `geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`;

  try {
    await Linking.openURL(native);
  } catch {
    await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`).catch(
      () => {},
    );
  }
}
