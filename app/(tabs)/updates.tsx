// app/(tabs)/updates.tsx
// This is the UPDATES tab — shows church announcements and reminders.
// At the top is a horizontal scrolling carousel of active reminders.
// Below that is the full list of all announcements with dates and locations.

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
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '@/components/AppHeader';
import { useAnnouncements } from '@/hooks/useFirestore';
import { Announcement } from '@/lib/firebase';
import { Colors, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { format } from 'date-fns';

// Each category gets its own color on the tag at the bottom of the card.
const CATEGORY_COLORS: Record<string, string> = {
  Event: Colors.primary,
  Notice: Colors.info,
  Reminder: Colors.warning,
  Edict: Colors.secondary,
  General: Colors.textSecondary,
};

// ─── Reminder Card ────────────────────────────────────────────────────────────
// Used in the horizontal carousel at the top of the screen.
// Only shows announcements where isReminder = true and isCompleted = false.
function ReminderCard({ item }: { item: Announcement }) {
  return (
    <View style={styles.reminderCard}>
      {item.imageUrl ? (
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.reminderImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.reminderImage, styles.imagePlaceholder]}>
          <Ionicons name="megaphone-outline" size={32} color={Colors.accent} />
        </View>
      )}
      <View style={styles.reminderMeta}>
        <Text style={styles.reminderTitle} numberOfLines={2}>
          {item.title}
        </Text>
        {item.location ? (
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={13} color={Colors.textMuted} />
            <Text style={styles.metaText} numberOfLines={1}>
              {item.location}
            </Text>
          </View>
        ) : null}
        <TouchableOpacity style={styles.detailsBtn}>
          <Text style={styles.detailsBtnText}>Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Announcement Card ────────────────────────────────────────────────────────
// Used in the full list below the carousel.
// Shows a COMPLETED badge if the event has already passed.
function AnnouncementCard({ item }: { item: Announcement }) {
  const dateStr = item.date
    ? format(new Date(item.date), 'EEEE, MMMM d, yyyy')
    : '';
  const catColor = CATEGORY_COLORS[item.category] ?? Colors.textSecondary;

  return (
    <View style={styles.announcementCard}>

      {/* Left side — image and completed badge */}
      <View style={styles.announcementLeft}>
        {item.imageUrl ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.announcementImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.announcementImage, styles.imagePlaceholder]}>
            <Ionicons name="megaphone-outline" size={26} color={Colors.accent} />
          </View>
        )}
        {item.isCompleted && (
          <View style={styles.completedBadge}>
            <Text style={styles.completedText}>COMPLETED</Text>
          </View>
        )}
      </View>

      {/* Right side — title, date, location, category tag */}
      <View style={styles.announcementContent}>
        <Text style={styles.announcementTitle} numberOfLines={2}>
          {item.title}
        </Text>
        {item.date ? (
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={13} color={Colors.textMuted} />
            <Text style={styles.metaText}>{dateStr}</Text>
          </View>
        ) : null}
        {item.location ? (
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={13} color={Colors.textMuted} />
            <Text style={styles.metaText} numberOfLines={1}>
              {item.location}
            </Text>
          </View>
        ) : null}
        <View style={[styles.categoryTag, { backgroundColor: catColor }]}>
          <Ionicons name="notifications-outline" size={12} color={Colors.white} />
          <Text style={styles.categoryText}>
            {item.category} / {item.audience}
          </Text>
        </View>
      </View>

    </View>
  );
}

// ─── Main Updates Screen ──────────────────────────────────────────────────────
export default function UpdatesScreen() {
  const [search, setSearch] = useState('');
  const { data: announcements, loading, error, refetch } = useAnnouncements();

  // Reminders carousel — only active (not completed) reminders
  const reminders = announcements.filter(a => a.isReminder && !a.isCompleted);

  // Filter announcements by search query
  const filtered = search.trim()
    ? announcements.filter(
        a =>
          a.title.toLowerCase().includes(search.toLowerCase()) ||
          (a.location ?? '').toLowerCase().includes(search.toLowerCase())
      )
    : announcements;

  return (
    <View style={styles.container}>

      {/* Top header bar */}
      <AppHeader
        title="Announcements"
        rightIcon1="notifications-outline"
        rightIcon2="list"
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
          <Text style={styles.searchLabel}>Search For Updates</Text>
          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={18} color={Colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
                placeholder="Search announcements..."
                placeholderTextColor={Colors.textMuted}
              />
            </View>
            <TouchableOpacity style={styles.searchBtn}>
              <Text style={styles.searchBtnText}>Search</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Running reminders horizontal carousel */}
        {reminders.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Running Church Reminders</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.remindersScroll}
            >
              {reminders.map(item => (
                <ReminderCard key={item.id} item={item} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* All announcements list */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Church Announcements</Text>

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
                Could not load announcements. Pull down to refresh.
              </Text>
            </View>
          )}

          {/* Announcement cards */}
          {!loading && !error && filtered.map(item => (
            <AnnouncementCard key={item.id} item={item} />
          ))}

          {/* Empty state */}
          {!loading && !error && filtered.length === 0 && (
            <View style={styles.emptyBox}>
              <Ionicons name="megaphone-outline" size={40} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No announcements yet.</Text>
              <Text style={styles.emptySubText}>
                Check back soon for updates from the church.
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
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },

  remindersScroll: { paddingRight: Spacing.base, gap: Spacing.md },
  reminderCard: {
    width: 220,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  reminderImage: { width: '100%', height: 130 },
  imagePlaceholder: {
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderMeta: { padding: Spacing.md },
  reminderTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  detailsBtn: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    alignSelf: 'flex-start',
  },
  detailsBtnText: { color: Colors.white, fontSize: FontSize.xs, fontWeight: '700' },

  announcementCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    flexDirection: 'row',
    overflow: 'hidden',
    ...Shadow.sm,
  },
  announcementLeft: { width: 90 },
  announcementImage: { width: 90, height: 90 },
  completedBadge: {
    backgroundColor: Colors.textSecondary,
    paddingVertical: 3,
    alignItems: 'center',
  },
  completedText: {
    color: Colors.white,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  announcementContent: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: 'space-between',
  },
  announcementTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  metaText: { fontSize: FontSize.xs, color: Colors.textMuted, flex: 1 },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.sm,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  categoryText: { color: Colors.white, fontSize: 11, fontWeight: '700' },

  emptyBox: { alignItems: 'center', padding: Spacing.xxl, gap: Spacing.sm },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.base, textAlign: 'center' },
  emptySubText: { color: Colors.textMuted, fontSize: FontSize.sm, textAlign: 'center' },
});