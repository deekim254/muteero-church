// app/(tabs)/_layout.tsx
// This file creates the bottom tab navigation bar.
// It defines the 4 tabs: Streams, Updates, Library, Settings.
// Each tab has its own icon that highlights when active.

import { Tabs } from 'expo-router';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing } from '@/constants/theme';

// This component renders the icon + label for each tab button.
interface TabIconProps {
  name: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  label: string;
}

function TabIcon({ name, focused, label }: TabIconProps) {
  return (
    <View style={styles.tabItem}>
      <Ionicons
        name={focused ? name : (`${name}-outline` as keyof typeof Ionicons.glyphMap)}
        size={24}
        color={focused ? Colors.tabActive : Colors.tabInactive}
      />
      <Text
        style={[
          styles.tabLabel,
          { color: focused ? Colors.tabActive : Colors.tabInactive },
          focused && styles.tabLabelActive,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      {/* Tab 1 — Streams (YouTube live and past services) */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Streams',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="tv" focused={focused} label="Streams" />
          ),
        }}
      />

      {/* Tab 2 — Updates (Announcements and reminders) */}
      <Tabs.Screen
        name="updates"
        options={{
          title: 'Updates',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="document-text" focused={focused} label="Updates" />
          ),
        }}
      />

      {/* Tab 3 — Library (Order of Service, Hymns, Sermons) */}
      <Tabs.Screen
        name="library"
        options={{
          title: 'Library',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="folder-open" focused={focused} label="Library" />
          ),
        }}
      />

      {/* Tab 4 — Settings */}
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="settings" focused={focused} label="Settings" />
          ),
        }}
      />

    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.tabBackground,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    height: Platform.OS === 'ios' ? 84 : 64,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingTop: 8,
    elevation: 12,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabLabel: {
    fontSize: FontSize.xs,
    fontWeight: '500',
  },
  tabLabelActive: {
    fontWeight: '700',
  },
});