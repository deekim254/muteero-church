// app/sermon/[id].tsx
// This is the SERMON DETAIL screen — shows the full content of a single sermon.
// It displays the series name, preacher, date, banner image, scripture reference,
// and the full sermon body including introduction, main points and conclusion.
// The [id] in the filename means this screen works for any sermon.

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Share,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSermon } from '@/hooks/useFirestore';
import { Colors, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { format } from 'date-fns';

export default function SermonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: sermon, loading, error } = useSermon(id);

  const handleShare = async () => {
    if (!sermon) return;
    await Share.share({
      message: `${sermon.title}\nBy ${sermon.preacher} — ${sermon.scripture}\n\nShared from Muteero Church App`,
    });
  };

  // Show loading spinner while fetching from Firebase
  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  // Show error screen if sermon could not be loaded
  if (error || !sermon) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.textMuted} />
        <Text style={styles.errorText}>Sermon not found.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const dateStr = sermon.date
    ? format(new Date(sermon.date), 'EEEE, MMMM d, yyyy')
    : '';

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>

      {/* ── Header bar ── */}
      <View style={styles.header}>
        {/* Back button */}
        <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>

        <View style={styles.headerRight}>
          {/* Share button */}
          <TouchableOpacity style={styles.headerBtn} onPress={handleShare}>
            <Ionicons name="share-social-outline" size={22} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Sermon content ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + Spacing.xxxl },
        ]}
        showsVerticalScrollIndicator={false}
      >

        {/* Sermon title */}
        <Text style={styles.sermonTitle}>{sermon.title}</Text>

        {/* Series name — tappable link */}
        <TouchableOpacity>
          <Text style={styles.seriesLink}>
            Sermon Series: {sermon.seriesTitle}
          </Text>
        </TouchableOpacity>

        {/* Preacher name and date */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <View style={styles.metaAvatar}>
              <Ionicons name="person-outline" size={16} color={Colors.textMuted} />
            </View>
            <Text style={styles.metaText}>{sermon.preacher}</Text>
          </View>
          <View style={styles.metaItem}>
            <View style={styles.metaAvatar}>
              <Ionicons name="calendar-outline" size={16} color={Colors.textMuted} />
            </View>
            <Text style={styles.metaText}>{dateStr}</Text>
          </View>
        </View>

        {/* Banner image — shows a placeholder if no image is uploaded */}
        {sermon.imageUrl ? (
          <Image
            source={{ uri: sermon.imageUrl }}
            style={styles.banner}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.bannerPlaceholder}>
            <Ionicons name="book-outline" size={56} color={Colors.accent} />
          </View>
        )}

        {/* Scripture reference pill */}
        <View style={styles.scripturePill}>
          <Text style={styles.scriptureText}>{sermon.scripture}</Text>
        </View>

        {/* Connection to theme section */}
        {sermon.connectionToTheme ? (
          <View style={styles.bodySection}>
            <Text style={styles.bodySectionTitle}>Connection To The Theme</Text>
            <Text style={styles.bodySectionText}>{sermon.connectionToTheme}</Text>
          </View>
        ) : null}

        {/* Introduction section */}
        {sermon.introduction ? (
          <View style={styles.bodySection}>
            <Text style={styles.bodySectionTitle}>Introduction</Text>
            <Text style={styles.bodySectionText}>{sermon.introduction}</Text>
          </View>
        ) : null}

        {/* Main sermon body */}
        {sermon.body ? (
          <View style={styles.bodySection}>
            <Text style={styles.bodySectionTitle}>Message</Text>
            <Text style={styles.bodySectionText}>{sermon.body}</Text>
          </View>
        ) : null}

        {/* Application points — bullet list */}
        {sermon.applicationPoints && sermon.applicationPoints.length > 0 ? (
          <View style={styles.bodySection}>
            <Text style={styles.bodySectionTitle}>Application Points</Text>
            {sermon.applicationPoints.map((pt, i) => (
              <View key={i} style={styles.appPoint}>
                <View style={styles.appPointDot} />
                <Text style={styles.bodySectionText}>{pt}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Conclusion section */}
        {sermon.conclusion ? (
          <View style={styles.bodySection}>
            <Text style={styles.bodySectionTitle}>Conclusion</Text>
            <Text style={styles.bodySectionText}>{sermon.conclusion}</Text>
          </View>
        ) : null}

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
  },
  headerBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: Colors.surface,
    ...Shadow.sm,
  },
  headerRight: { flexDirection: 'row', gap: Spacing.sm },

  scroll: { flex: 1 },
  content: { padding: Spacing.base },

  sermonTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    lineHeight: 34,
  },
  seriesLink: {
    fontSize: FontSize.base,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: Spacing.lg,
    textDecorationLine: 'underline',
  },

  metaRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
    flexWrap: 'wrap',
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  metaAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '500',
  },

  banner: {
    width: '100%',
    height: 200,
    borderRadius: Radius.lg,
    marginBottom: Spacing.lg,
  },
  bannerPlaceholder: {
    width: '100%',
    height: 180,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },

  scripturePill: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.round,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    alignSelf: 'flex-start',
    marginBottom: Spacing.xl,
  },
  scriptureText: {
    color: Colors.white,
    fontSize: FontSize.base,
    fontWeight: '700',
  },

  bodySection: { marginBottom: Spacing.xl },
  bodySectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  bodySectionText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    lineHeight: 26,
    flex: 1,
  },
  appPoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  appPointDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
    marginTop: 9,
    flexShrink: 0,
  },

  errorText: {
    fontSize: FontSize.base,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  backBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  backBtnText: { color: Colors.white, fontWeight: '700' },
});