// app/(tabs)/index.tsx
// This is the STREAMS tab — the first screen users see when they open the app.
// It shows the current live service at the top, and recently uploaded
// YouTube streams below it. Users can search and watch any stream.

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '@/components/AppHeader';
import { useStreams, useLiveStream } from '@/hooks/useFirestore';
import { Stream } from '@/lib/firebase';
import { Colors, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { format } from 'date-fns';

// ─── Live Badge ───────────────────────────────────────────────────────────────
// The red LIVE indicator that appears on the current live stream.
function LiveBadge() {
  return (
    <View style={styles.liveBadge}>
      <View style={styles.liveDot} />
      <Text style={styles.liveText}>LIVE</Text>
    </View>
  );
}

// ─── Stream Card ──────────────────────────────────────────────────────────────
// Each card shows a stream thumbnail, title, preacher name, date and watch button.
function StreamCard({ stream, onPress }: { stream: Stream; onPress: () => void }) {
  const dateStr = stream.serviceDate
    ? format(new Date(stream.serviceDate), 'EEEE, MMMM d, yyyy')
    : '';

  return (
    <TouchableOpacity style={styles.streamCard} onPress={onPress} activeOpacity={0.85}>

      {/* Thumbnail image from YouTube */}
      <View style={styles.thumbnailWrap}>
        <Image
          source={{
            uri:
              stream.thumbnailUrl ||
              `https://img.youtube.com/vi/${stream.youtubeVideoId}/hqdefault.jpg`,
          }}
          style={styles.thumbnail}
          resizeMode="cover"
        />
        <View style={styles.playOverlay}>
          <Ionicons name="play-circle" size={44} color="rgba(255,255,255,0.9)" />
        </View>
        {stream.isLive && (
          <View style={styles.liveOverlay}>
            <LiveBadge />
          </View>
        )}
      </View>

      {/* Stream details below the thumbnail */}
      <View style={styles.cardMeta}>
        <View style={styles.cardMetaLeft}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {stream.title}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="person-outline" size={13} color={Colors.textMuted} />
            <Text style={styles.metaText} numberOfLines={1}>
              {stream.preacher}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={13} color={Colors.textMuted} />
            <Text style={styles.metaText}>{dateStr}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.watchBtn} onPress={onPress}>
          <Ionicons name="play" size={14} color={Colors.white} />
          <Text style={styles.watchBtnText}>Watch</Text>
        </TouchableOpacity>
      </View>

    </TouchableOpacity>
  );
}

// ─── Main Streams Screen ──────────────────────────────────────────────────────
export default function StreamsScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [searchActive, setSearchActive] = useState('');

  const { data: liveStream } = useLiveStream();
  const { data: streams, loading, error, refetch } = useStreams(searchActive);

  // Filter out the live stream from the recent list to avoid showing it twice
  const recentStreams = streams.filter(s => !s.isLive);

  const handleWatch = (stream: Stream) => {
    router.push(
      `/streams/watch?videoId=${stream.youtubeVideoId}&title=${encodeURIComponent(stream.title)}`
    );
  };

  return (
    <View style={styles.container}>

      {/* Top header bar */}
      <AppHeader
        title="Live Services"
        rightIcon1="musical-notes"
        rightIcon2="list"
        onRightIcon1Press={() => router.push('/(tabs)/library')}
        onRightIcon2Press={() => router.push('/streams/all')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refetch}
            colors={[Colors.primary]}
          />
        }
      >

        {/* Search bar */}
        <View style={styles.searchWrap}>
          <Text style={styles.searchLabel}>Search For Streams</Text>
          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={18} color={Colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
                placeholder="Search streams..."
                placeholderTextColor={Colors.textMuted}
                onSubmitEditing={() => setSearchActive(search)}
              />
            </View>
            <TouchableOpacity
              style={styles.searchBtn}
              onPress={() => setSearchActive(search)}
            >
              <Text style={styles.searchBtnText}>Search</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Live stream section — only shows if there is an active live stream */}
        {liveStream && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle} numberOfLines={1}>
                {liveStream.title}
              </Text>
              <TouchableOpacity onPress={() => handleWatch(liveStream)}>
                <Text style={styles.viewDetails}>View Details</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.livePlayerWrap}
              onPress={() => handleWatch(liveStream)}
              activeOpacity={0.9}
            >
              <Image
                source={{
                  uri: `https://img.youtube.com/vi/${liveStream.youtubeVideoId}/hqdefault.jpg`,
                }}
                style={styles.livePlayerImage}
                resizeMode="cover"
              />
              <View style={styles.livePlayerOverlay}>
                <Ionicons
                  name="play-circle-outline"
                  size={56}
                  color="rgba(255,255,255,0.88)"
                />
                <View style={styles.livePlayerBadges}>
                  <Text style={styles.liveTimer}>00:00</Text>
                  <LiveBadge />
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Recently uploaded streams */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recently Uploaded Streams</Text>
            <TouchableOpacity onPress={() => router.push('/streams/all')}>
              <Text style={styles.viewDetails}>View All</Text>
            </TouchableOpacity>
          </View>

          {/* Loading spinner */}
          {loading && (
            <ActivityIndicator
              size="large"
              color={Colors.primary}
              style={{ marginTop: Spacing.xl }}
            />
          )}

          {/* Error message */}
          {error && (
            <View style={styles.emptyBox}>
              <Ionicons name="cloud-offline-outline" size={32} color={Colors.textMuted} />
              <Text style={styles.emptyText}>
                Could not load streams. Pull down to refresh.
              </Text>
            </View>
          )}

          {/* Stream cards */}
          {!loading &&
            !error &&
            recentStreams.slice(0, 6).map(stream => (
              <StreamCard
                key={stream.id}
                stream={stream}
                onPress={() => handleWatch(stream)}
              />
            ))}

          {/* Empty state — shown when Firebase has no streams yet */}
          {!loading && !error && recentStreams.length === 0 && (
            <View style={styles.emptyBox}>
              <Ionicons name="videocam-outline" size={40} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No streams uploaded yet.</Text>
              <Text style={styles.emptySubText}>
                Check back after Sunday service.
              </Text>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxxl },

  searchWrap: { margin: Spacing.base, marginBottom: 0 },
  searchLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
    marginLeft: Spacing.sm,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 46,
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  searchInput: { flex: 1, fontSize: FontSize.base, color: Colors.textPrimary },
  searchBtn: { paddingHorizontal: Spacing.sm },
  searchBtnText: { color: Colors.primary, fontSize: FontSize.base, fontWeight: '600' },

  section: { marginTop: Spacing.lg, paddingHorizontal: Spacing.base },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  viewDetails: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '600' },

  livePlayerWrap: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    height: 200,
    backgroundColor: '#000',
    ...Shadow.md,
  },
  livePlayerImage: { width: '100%', height: '100%' },
  livePlayerOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  livePlayerBadges: {
    position: 'absolute',
    bottom: Spacing.sm,
    left: Spacing.sm,
    right: Spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  liveTimer: { color: Colors.white, fontSize: FontSize.sm, fontWeight: '600' },

  streamCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  thumbnailWrap: { height: 160, backgroundColor: '#111' },
  thumbnail: { width: '100%', height: '100%' },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  liveOverlay: { position: 'absolute', bottom: Spacing.sm, right: Spacing.sm },

  cardMeta: {
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  cardMetaLeft: { flex: 1 },
  cardTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  metaText: { fontSize: FontSize.xs, color: Colors.textMuted, flex: 1 },

  watchBtn: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  watchBtnText: { color: Colors.white, fontSize: FontSize.sm, fontWeight: '700' },

  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.live,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    gap: 4,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.white },
  liveText: { color: Colors.white, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },

  emptyBox: { alignItems: 'center', padding: Spacing.xxl, gap: Spacing.sm },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.base, textAlign: 'center' },
  emptySubText: { color: Colors.textMuted, fontSize: FontSize.sm, textAlign: 'center' },
});