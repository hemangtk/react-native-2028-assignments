import { Stack } from 'expo-router';

// Root layout: a Stack navigator.
// - "(tabs)" holds the Home and Explore tabs (no Stack header, Home has its own header).
// - "category/[id]" opens on top of the tabs and gets a Back button automatically.
export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#1E3A8A' },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700' },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="category/[id]" options={{ title: 'Category' }} />
    </Stack>
  );
}
