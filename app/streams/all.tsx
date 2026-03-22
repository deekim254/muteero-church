// app/streams/all.tsx
// This is the ALL STREAMS screen — shows every uploaded YouTube stream
// grouped by month. Users can search and tap Watch on any stream.

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStreams } from '@/hooks/useFirestore';
import { Stream } from '@/lib/firebase';
import { Colors, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { format } from 'date-fns';

export default function AllStreamsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [searchActive, setSearchActive] = useState('');
  const { data: streams, loading } = useStreams(searchActive);

  const grouped: Record<string, Stream[]> = {};
  streams.forEach(s => {
    const month = s.serviceDate
      ? format(new Date(s.serviceDate), 'MMMM yyyy')
      : 'Unknown Date';
    if (!grouped[month]) grouped[month] = [];
    grouped[month].push(s);
  });

  const sections = Object.entries(grouped);

  const handleWatch = (stream: Stream) => {
    router.push(
      `/streams/watch?videoId=${stream.youtubeVideoId}&title=${encodeURIComponent(stream.title)}`
    );
  };

  const EmptyComponent = (
    <View style={styles.emptyBox}>
      <Ionicons name="videocam-outline" size={48} color={Colors.textMuted} />
      <Text style={styles.emptyText}>No streams found.</Text>
      <Text style={styles.emptySubText}>
        Streams will appear here once the admin uploads them.
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ALL YOUTUBE LIVESTREAMS</Text>
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search for streams..."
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

      {loading ? (
        <ActivityIndicator
          size="large"
          color={Colors.primary}
          style={{ marginTop: Spacing.xxl }}
        />
      ) : (
        <FlatList
          data={sections}
          keyExtractor={([month]) => month}
          contentContainerStyle={styles.list}
          ListEmptyComponent={EmptyComponent}
          renderItem={({ item: [month, items] }) => (
            <View style={styles.monthGroup}>
              <View style={styles.monthHeader}>
                <Text style={styles.monthText}>{month}</Text>
              </View>
              {items.map(stream => (
                <TouchableOpacity
                  key={stream.id}
                  style={styles.streamCard}
                  onPress={() => handleWatch(stream)}
                  activeOpacity={0.85}
                >
                  <Image
                    source={{
                      uri:
                        stream.thumbnailUrl ||
                        `https://img.youtube.com/vi/${stream.youtubeVideoId}/hqdefault.jpg`,
                    }}
                    style={styles.thumb}
                    resizeMode="cover"
                  />
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardTitle} numberOfLines={2}>
                      {stream.title}
                    </Text>
                    <View style={styles.metaRow}>
                      <Ionicons name="person-outline" size={12} color={Colors.textMuted} />
                      <Text style={styles.metaText} numberOfLines={1}>
                        {stream.preacher}
                      </Text>
                    </View>
                    <View style={styles.metaRow}>
                      <Ionicons name="calendar-outline" size={12} color={Colors.textMuted} />
                      <Text style={styles.metaText}>
                        {stream.serviceDate
                          ? format(new Date(stream.serviceDate), 'EEEE, MMMM d, yyyy')
                          : ''}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.watchBtn}
                    onPress={() => handleWatch(stream)}
                  >
                    <Ionicons name="play" size={13} color={Colors.white} />
                    <Text style={styles.watchText}>Watch</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
          )}
        />
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  headerTitle: {
    fontSize: FontSize.md,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 0.5,
    flex: 1,
  },

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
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

  list: { paddingHorizontal: Spacing.base, paddingBottom: 100 },
  monthGroup: { marginBottom: Spacing.lg },
  monthHeader: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  monthText: { color: Colors.white, fontSize: FontSize.base, fontWeight: '700' },

  streamCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    ...Shadow.sm,
  },
  thumb: { width: 100, height: 80 },
  cardInfo: { flex: 1, padding: Spacing.md },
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
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    margin: Spacing.sm,
  },
  watchText: { color: Colors.white, fontSize: FontSize.xs, fontWeight: '700' },

  emptyBox: { alignItems: 'center', padding: Spacing.xxl, gap: Spacing.sm },
  emptyText: {
    color: Colors.textMuted,
    fontSize: FontSize.base,
    textAlign: 'center',
  },
  emptySubText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    textAlign: 'center',
  },
});