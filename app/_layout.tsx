import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="select-emotion-new" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="select-emotion-app" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="select-emotion-all" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="select-emotion-green" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="select-emotion-yellow" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="select-emotion-blue" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="select-emotion-red" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="clock-animation" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="orbs-page" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="add-emotion" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="selected-emotions" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="connecting" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'fade' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
