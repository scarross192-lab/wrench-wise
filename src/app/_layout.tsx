import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { Colors } from '../theme/colors';

export default function RootLayout() {
  return (
    <ThemeProvider value={DarkTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.navy },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="add-vehicle" />
        <Stack.Screen name="compare-parts" />
        <Stack.Screen name="troubleshoot" />
        <Stack.Screen name="identify-part" />
      </Stack>
    </ThemeProvider>
  );
}
