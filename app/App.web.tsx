import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PrivacyPolicy } from './src/ui/PrivacyPolicy';
import { C } from './src/ui/theme';

/** A real anchor, so crawlers that render `/` find the static article pages. */
const guias = (
  <p style={{ marginTop: 32, fontFamily: 'system-ui, sans-serif', fontSize: 16 }}>
    <a href="/artigos/" style={{ color: C.accent, fontWeight: 700 }}>
      Guias e receitas de churrasco
    </a>
  </p>
);

export default function App() {
  return (
    <SafeAreaProvider>
      <PrivacyPolicy footer={guias} />
    </SafeAreaProvider>
  );
}
