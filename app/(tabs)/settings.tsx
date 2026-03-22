// app/(tabs)/settings.tsx
// This is the SETTINGS tab — allows users to customize their app experience.
// Sections:
// 1. Configuration — font size selector, notifications toggle
// 2. Regional — about the ministry, share app, rate app, check for updates
// 3. Legal — privacy policy, terms of use

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { useSettings } from '@/hooks/useSettings';
import { Colors, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';

// The 4 font size options the user can pick from
const FONT_SIZES = [
  { label: 'Small', value: 0.8 },
  { label: 'Normal', value: 1.0 },
  { label: 'Large', value: 1.3 },
  { label: 'X-Large', value: 1.6 },
];

// ─── Settings Item ────────────────────────────────────────────────────────────
// A single row in the settings list — icon on the left, label in the middle,
// and either a chevron arrow or a custom element on the right.
function SettingsItem({
  icon,
  label,
  onPress,
  rightElement,
  iconBg,
}: {
  icon: any;
  label: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  iconBg?: string;
}) {
  return (
    <TouchableOpacity
      style={styles.item}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.itemIcon, { backgroundColor: iconBg ?? Colors.primary }]}>
        <Ionicons name={icon} size={20} color={Colors.white} />
      </View>
      <Text style={styles.itemLabel}>{label}</Text>
      {rightElement ?? (
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
      )}
    </TouchableOpacity>
  );
}

// ─── Main Settings Screen ─────────────────────────────────────────────────────
export default function SettingsScreen() {
  const { settings, setFontSize, setNotifications } = useSettings();
  const insets = useSafeAreaInsets();

  const handleShare = () => {
    Alert.alert(
      'Share Muteero Church App',
      'Sharing functionality will be enabled once the app is published on the app stores.',
      [{ text: 'OK' }]
    );
  };

  const handleRate = () => {
    Alert.alert(
      'Rate the App',
      'Thank you for using the Muteero Church app! Rating will be available once the app is published.',
      [{ text: 'OK' }]
    );
  };

  const handleCheckUpdates = () => {
    Alert.alert(
      'Check For Updates',
      'You are on the latest version of Muteero Church.',
      [{ text: 'OK' }]
    );
  };

  const handleAbout = () => {
    Linking.openURL('https://pceakarenwest.org').catch(() => {
      Alert.alert('Could not open link', 'Please visit pceakarenwest.org in your browser.');
    });
  };

  return (
    <View style={styles.container}>

      {/* Top header bar */}
      <AppHeader title="App Settings" rightIcon1="lock-closed-outline" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Spacing.xxxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Subtitle description */}
        <Text style={styles.subtitle}>
          Make adjustments to the configurations of the Muteero Church application
          to better suit your viewing experience.
        </Text>

        {/* ── CONFIGURATION SECTION ── */}
        <Text style={styles.sectionHeader}>Configuration</Text>
        <View style={styles.card}>

          {/* Font size selector */}
          <View style={styles.item}>
            <View style={[styles.itemIcon, { backgroundColor: Colors.primary }]}>
              <Ionicons name="text" size={20} color={Colors.white} />
            </View>
            <Text style={styles.itemLabel}>Default Font Size</Text>
          </View>

          {/* Font size buttons — Small, Normal, Large, X-Large */}
          <View style={styles.fontSizeRow}>
            {FONT_SIZES.map(f => {
              const isActive = Math.abs(settings.fontSizeMultiplier - f.value) < 0.05;
              return (
                <TouchableOpacity
                  key={f.value}
                  style={[styles.fontSizeBtn, isActive && styles.fontSizeBtnActive]}
                  onPress={() => setFontSize(f.value)}
                >
                  <Text
                    style={[
                      styles.fontSizeBtnText,
                      isActive && styles.fontSizeBtnTextActive,
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.divider} />

          {/* Notifications toggle */}
          <View style={styles.item}>
            <View style={[styles.itemIcon, { backgroundColor: Colors.primary }]}>
              <Ionicons name="notifications" size={20} color={Colors.white} />
            </View>
            <Text style={styles.itemLabel}>Notifications</Text>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={setNotifications}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>

        </View>

        {/* ── REGIONAL SECTION ── */}
        <Text style={styles.sectionHeader}>Regional</Text>
        <View style={styles.card}>
          <SettingsItem
            icon="information-circle-outline"
            label="About the Ministry"
            iconBg={Colors.primary}
            onPress={handleAbout}
            rightElement={
              <Ionicons name="open-outline" size={18} color={Colors.textMuted} />
            }
          />
          <View style={styles.divider} />
          <SettingsItem
            icon="share-social-outline"
            label="Share App with Friends"
            iconBg={Colors.primary}
            onPress={handleShare}
            rightElement={
              <Ionicons name="paper-plane-outline" size={18} color={Colors.textMuted} />
            }
          />
          <View style={styles.divider} />
          <SettingsItem
            icon="star-outline"
            label="Rate the App"
            iconBg={Colors.primary}
            onPress={handleRate}
          />
          <View style={styles.divider} />
          <SettingsItem
            icon="refresh-outline"
            label="Check For Updates"
            iconBg={Colors.primary}
            onPress={handleCheckUpdates}
          />
        </View>

        {/* ── LEGAL SECTION ── */}
        <Text style={styles.sectionHeader}>Legal</Text>
        <View style={styles.card}>
          <SettingsItem
            icon="document-text-outline"
            label="Privacy Policy"
            iconBg={Colors.textSecondary}
            onPress={() => Alert.alert('Privacy Policy', 'Coming soon.')}
          />
          <View style={styles.divider} />
          <SettingsItem
            icon="shield-checkmark-outline"
            label="Terms of Use"
            iconBg={Colors.textSecondary}
            onPress={() => Alert.alert('Terms of Use', 'Coming soon.')}
          />
        </View>

        {/* App version info at the bottom */}
        <Text style={styles.versionText}>Muteero Church v1.0.0</Text>
        <Text style={styles.versionSubText}>PCEA Karen West Parish · Nairobi, Kenya</Text>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.base },

  subtitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },

  sectionHeader: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    marginBottom: Spacing.xl,
    overflow: 'hidden',
    ...Shadow.sm,
  },

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  itemIcon: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemLabel: {
    flex: 1,
    fontSize: FontSize.base,
    fontWeight: '600',
    color: Colors.textPrimary,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: Spacing.base + 38 + Spacing.md,
  },

  fontSizeRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  fontSizeBtn: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  fontSizeBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  fontSizeBtnText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  fontSizeBtnTextActive: {
    color: Colors.white,
  },

  versionText: {
    textAlign: 'center',
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginTop: Spacing.lg,
  },
  versionSubText: {
    textAlign: 'center',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
});