import { requireOptionalNativeModule } from 'expo';
import { Appearance } from 'react-native';

const native = requireOptionalNativeModule<{ systemIsDark: boolean }>('SystemTheme');

/**
 * Whether the device is in dark mode, which is what the native splash followed.
 * On Android, Appearance reports light because the app pins itself to light, so the native module reads the system.
 */
export function systemIsDark(): boolean {
  return native?.systemIsDark ?? Appearance.getColorScheme() === 'dark';
}
