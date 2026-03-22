// components/AppHeader.tsx
// This is the branded top header bar that appears on every screen.
// It shows the church logo on the left, screen title in the center,
// and optional action buttons on the right.

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing } from '@/constants/theme';

interface AppHeaderProps {
  title: string;
  rightIcon1?: keyof typeof Ionicons.glyphMap;
  rightIcon2?: keyof typeof Ionicons.glyphMap;
  onRightIcon1Press?: () => void;
  onRightIcon2Press?: () => void;
  showBack?: boolean;
  onBack?: () => void;
}

export function AppHeader({
  title,
  rightIcon1,
  rightIcon2,
  onRightIcon1Press,
  onRightIcon2Press,
  showBack,
  onBack,
}: AppHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.inner}>

        {/* Left side — shows back arrow on detail screens, logo on main screens */}
        {showBack ? (
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
          </TouchableOpacity>
        ) : (
          <View style={styles.logoWrap}>
            {/* This is a placeholder logo. Replace with your actual church logo image later. */}
            <View style={styles.logoPlaceholder}>
              <Ionicons name="leaf" size={22} color={Colors.accent} />
            </View>
          </View>
        )}

        {/* Center — the screen title */}
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        {/* Right side — optional icon buttons */}
        <View style={styles.rightActions}>
          {rightIcon1 && (
            <TouchableOpacity style={styles.iconBtn} onPress={onRightIcon1Press}>
              <Ionicons name={rightIcon1} size={22} color={Colors.white} />
            </TouchableOpacity>
          )}
          {rightIcon2 && (
            <TouchableOpacity style={styles.iconBtn} onPress={onRightIcon2Press}>
              <Ionicons name={rightIcon2} size={22} color={Colors.white} />
            </TouchableOpacity>
          )}
          {!rightIcon1 && !rightIcon2 && <View style={styles.rightPlaceholder} />}
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.md,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoWrap: {
    width: 40,
    alignItems: 'flex-start',
  },
  logoPlaceholder: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.accent,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textOnPrimary,
    letterSpacing: 0.3,
    paddingHorizontal: Spacing.sm,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    width: 72,
    justifyContent: 'flex-end',
  },
  iconBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  rightPlaceholder: {
    width: 72,
  },
});
