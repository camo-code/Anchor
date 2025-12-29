import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        title: '',
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="name" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="age" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="how-are-you" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="struggle-emotions" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="feel-loved" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="feel-appreciated" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="feel-hurt" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="classify-yourself" options={{ headerShown: false, title: '' }} />
    </Stack>
  );
}

