import { requireOptionalNativeModule } from 'expo';
import { Appearance } from 'react-native';

const native = requireOptionalNativeModule<{ systemIsDark: boolean }>('SystemTheme');

export function systemIsDark(): boolean {
  return native?.systemIsDark ?? Appearance.getColorScheme() === 'dark';
}
