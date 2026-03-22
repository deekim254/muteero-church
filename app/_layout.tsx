// app/_layout.tsx
// This is the ROOT layout of the entire app.
// It is the first file that runs when the app starts.
// It sets up fonts, the splash screen, and the main navigation stack.

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';

// Keep the splash screen visible while we load fonts and assets.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    // Hide the splash screen once the layout has mounted.
    SplashScreen.hideAsync();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>

        {/* Sets the status bar (top of phone) to light/white text */}
        <StatusBar style="light" backgroundColor={Colors.primary} />

        {/* The main navigation stack — defines all the screens in the app */}
        <Stack screenOptions={{ headerShown: false }}>

          {/* The 4 bottom tabs — Streams, Updates, Library, Settings */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

          {/* Hymn detail screen — slides in from the right */}
          <Stack.Screen
            name="hymn/[id]"
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />

          {/* Sermon detail screen — slides in from the right */}
          <Stack.Screen
            name="sermon/[id]"
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />

          {/* All streams list screen — slides in from the right */}
          <Stack.Screen
            name="streams/all"
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />

        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}