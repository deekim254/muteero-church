// hooks/useSettings.ts
// Saves and loads user preferences on the device using AsyncStorage.
// AsyncStorage works like a mini-database stored directly on the phone.
// Even if the app is closed and reopened, the settings are remembered.

import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// These are the "keys" used to store each setting on the device.
// Think of them like labels on storage boxes.
const STORAGE_KEYS = {
  FONT_SIZE: '@muteero/fontSizeMultiplier',
  NOTIFICATIONS: '@muteero/notificationsEnabled',
} as const;

// This describes what our settings object looks like.
interface Settings {
  fontSizeMultiplier: number;  // 0.8 = small, 1.0 = normal, 1.3 = large, 1.6 = x-large
  notificationsEnabled: boolean;
}

// These are the default values used when the app is opened for the first time.
const DEFAULTS: Settings = {
  fontSizeMultiplier: 1.0,
  notificationsEnabled: true,
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  // When the app loads, read the saved settings from the device.
  useEffect(() => {
    (async () => {
      try {
        const [fontSize, notifs] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.FONT_SIZE),
          AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
        ]);
        setSettings({
          fontSizeMultiplier: fontSize ? parseFloat(fontSize) : DEFAULTS.fontSizeMultiplier,
          notificationsEnabled: notifs !== null ? notifs === 'true' : DEFAULTS.notificationsEnabled,
        });
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  // Save a new font size to the device when the user changes it.
  const setFontSize = async (multiplier: number) => {
    const clamped = Math.min(2.0, Math.max(0.7, multiplier));
    setSettings(s => ({ ...s, fontSizeMultiplier: clamped }));
    await AsyncStorage.setItem(STORAGE_KEYS.FONT_SIZE, String(clamped));
  };

  // Save the notifications preference to the device when the user toggles it.
  const setNotifications = async (enabled: boolean) => {
    setSettings(s => ({ ...s, notificationsEnabled: enabled }));
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, String(enabled));
  };

  return { settings, loaded, setFontSize, setNotifications };
}