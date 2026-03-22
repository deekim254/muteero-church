// app/hymn/[id].tsx
// This is the HYMN VIEWER screen — shows the full lyrics of a single hymn.
// It has a font size control at the top so users can make the text
// bigger or smaller for easier reading during the service.
// The [id] in the filename means this screen works for any hymn —
// the specific hymn is loaded based on the ID passed from the hymns list.

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHymn } from '@/hooks/useFirestore';
import { Colors, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';

export default function HymnViewerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: hymn, loading, error } = useHymn(id);

  // Font size starts at 18px — user can increase or decrease with + and - buttons
  const [fontSize, setFontSize] = useState(18);

  const handleShare = async () => {
    if (!hymn) return;
    await Share.share({
      message: `${hymn.hymnBook} No. ${hymn.hymnNumber} — ${hymn.title}\n\n${hymn.lyrics}\n\nShared from Muteero Church App`,
      title: hymn.title,
    });
  };

  // Show a loading spinner while the hymn is being fetched from Firebase
  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  // Show an error screen if the hymn could not be loaded
  if (error || !hymn) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.textMuted} />
        <Text style={styles.errorText}>Could not load this hymn.</Text>
        <TouchableOpacity style={styles.backBtn2} onPress={() => router.back()}>
          <Text style={styles.backBtn2Text}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>

      {/* ── Header bar ── */}
      <View style={styles.header}>
        {/* Back button — returns to the hymns list */}
        <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>

        {/* Hymn book and number in the center */}
        <Text style={styles.headerTitle} numberOfLines={1}>
          {hymn.hymnBook.toUpperCase()} NO. {hymn.hymnNumber}
        </Text>

        {/* Share button */}
        <TouchableOpacity style={styles.headerBtn} onPress={handleShare}>
          <Ionicons name="share-social-outline" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* ── Font size control bar ── */}
      <View style={styles.fontRow}>
        <Text style={styles.fontLabel}>Aa</Text>
        <Text style={styles.fontSizeTag}>Font Size</Text>

        {/* Visual progress bar showing current font size */}
        <View style={styles.sliderTrack}>
          <View
            style={[
              styles.sliderFill,
              { width: `${((fontSize - 12) / 18) * 100}%` },
            ]}
          />
        </View>

        {/* Decrease font size button */}
        <TouchableOpacity
          style={styles.fontBtn}
          onPress={() => setFontSize(f => Math.max(12, f - 2))}
        >
          <Ionicons name="remove" size={18} color={Colors.primary} />
        </TouchableOpacity>

        {/* Increase font size button */}
        <TouchableOpacity
          style={styles.fontBtn}
          onPress={() => setFontSize(f => Math.min(30, f + 2))}
        >
          <Ionicons name="add" size={18} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* ── Lyrics content ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.lyricsContent,
          { paddingBottom: insets.bottom + Spacing.xxxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hymn title */}
        <Text style={styles.hymnFullTitle}>{hymn.title}</Text>

        {/* Swahili/Kikuyu title if it exists */}
        {hymn.titleSwahili ? (
          <Text style={styles.hymnSubTitle}>{hymn.titleSwahili}</Text>
        ) : null}

        {/* Lyrics — each paragraph separated by a blank line is a new stanza */}
        {hymn.lyrics.split('\n\n').map((stanza, i) => (
          <Text
            key={i}
            style={[styles.stanza, { fontSize, lineHeight: fontSize * 1.7 }]}
          >
            {stanza.trim()}
          </Text>
        ))}
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centered: { alignItems: 'center', justifyContent: 'center', gap: Spacing.md },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: Colors.surfaceAlt,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: FontSize.sm,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 1,
    paddingHorizontal: Spacing.sm,
  },

  fontRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  fontLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  fontSizeTag: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textPrimary },
  sliderTrack: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: Radius.round,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.round,
  },
  fontBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: { flex: 1 },
  lyricsContent: { padding: Spacing.xl },

  hymnFullTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  hymnSubTitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    fontStyle: 'italic',
  },
  stanza: {
    color: Colors.textPrimary,
    marginBottom: Spacing.xl,
  },

  errorText: {
    fontSize: FontSize.base,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  backBtn2: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  backBtn2Text: { color: Colors.white, fontWeight: '700' },
});