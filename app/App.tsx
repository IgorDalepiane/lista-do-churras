import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MonetizationProvider } from './src/monetization/MonetizationProvider';
import { AppShell } from './src/ui/AppShell';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <MonetizationProvider>
        <AppShell />
      </MonetizationProvider>
    </SafeAreaProvider>
  );
}
