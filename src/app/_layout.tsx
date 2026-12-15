import '../../global.css';

import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { useFonts } from 'expo-font';
import { getLocales } from 'expo-localization';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { selectDashboardLocale } from '../i18n/dashboard-locale';
import { messages as english } from '../locales/en/messages';
import { messages as polish } from '../locales/pl/messages';

const locale = selectDashboardLocale(getLocales());
i18n.loadAndActivate({ locale, messages: locale === 'pl' ? polish : english });

const navigationTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: '#1a1d1f' },
};

/** Provides the bundled instrument fonts, locale, and cockpit theme to every screen. */
export default function RootLayout(): React.JSX.Element {
  const [fontsLoaded, fontError] = useFonts({
    'B612-Bold': require('../../docs/common-sense-design/fonts/B612-Bold.ttf'),
    'B612-Regular': require('../../docs/common-sense-design/fonts/B612-Regular.ttf'),
    'B612Mono-Regular': require('../../docs/common-sense-design/fonts/B612Mono-Regular.ttf'),
    'B612Mono-Bold': require('../../docs/common-sense-design/fonts/B612Mono-Bold.ttf'),
  });

  if (!fontsLoaded && !fontError) {
    return <View className="flex-1 bg-dashboard" />;
  }

  return (
    <I18nProvider i18n={i18n}>
      <StatusBar style="light" />
      <ThemeProvider value={navigationTheme}>
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: navigationTheme.colors.background }}>
          <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
        </GestureHandlerRootView>
      </ThemeProvider>
    </I18nProvider>
  );
}
