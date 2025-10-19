import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { PaperProvider, MD3LightTheme } from 'react-native-paper';

import { AuthProvider } from '../contexts/AuthContext';

// Pure white theme - no dark mode
const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    // All backgrounds white
    surface: '#FFFFFF',
    surfaceVariant: '#FFFFFF',
    background: '#FFFFFF',

    // Dark text for readability
    onSurface: '#000000',
    onSurfaceVariant: '#333333',
    onBackground: '#000000',

    // Simple primary colors
    primary: '#007AFF',
    onPrimary: '#FFFFFF',

    // Borders and outlines
    outline: '#E0E0E0',
    outlineVariant: '#F5F5F5',
  },
};

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <PaperProvider theme={lightTheme}>
      <AuthProvider>
        <ThemeProvider value={DefaultTheme}>
          <Stack>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          </Stack>
          <StatusBar style="dark" />
        </ThemeProvider>
      </AuthProvider>
    </PaperProvider>
  );
}
