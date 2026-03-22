// app/(tabs)/library.tsx
// This is the LIBRARY tab — it has 3 sub-sections accessed via buttons at the top:
// 1. Order of Service — the Sunday program uploaded by the admin
// 2. Hymns — searchable list of all hymns, tap one to read the full lyrics
// 3. Sermons — list of sermon series, tap one to read the full sermon

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  TextInput,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '@/components/AppHeader';
import { useCurrentOrderOfService, useHymns, useSermons } from '@/hooks/useFirestore';
import { Hymn, Sermon, OrderOfService } from '@/lib/firebase';
import { Colors, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { format } from 'date-fns';

// The 3 possible sub-tabs inside the Library screen
type Tab = 'order' | 'hymns' | 'sermons';

// ─── Order of Service View ────────────────────────────────────────────────────
// Shows the full Sunday program — leader, hymns, readings, sermon, etc.
function OrderOfServiceView({ data }: { data: OrderOfService }) {
  const dateStr = format(new Date(data.date), 'EEEE, MMMM d, yyyy');

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.orderContent}
    >
      {/* Church header card */}
      <View style={styles.orderHeaderCard}>
        <Text style={styles.orderChurchName}>PCEA Karen West Parish</Text>
        <Text style={styles.orderChurchSub}>Muteero Church</Text>
        <View style={styles.orderDivider} />
        <Text style={styles.orderDate}>{dateStr}</Text>
        <Text style={styles.orderServiceType}>{data.serviceType}</Text>
        {data.theme ? (
          <Text style={styles.orderTheme}>Theme: {data.theme}</Text>
        ) : null}
      </View>

      {/* Individual service items */}
      <View style={styles.orderItems}>
        <ServiceItem
          label="Leader of Service"
          value={data.leaderOfService}
          icon="person"
        />
        <ServiceItem
          label="Call to Worship"
          value={data.callToWorshipVerse}
          subValue={data.callToWorshipText}
          icon="book-outline"
        />
        <ServiceItem
          label="Opening Hymn"
          value={`${data.openingHymn.hymnBook} No. ${data.openingHymn.hymnNumber}`}
          subValue={data.openingHymn.hymnTitle}
          icon="musical-notes-outline"
        />
        {data.bibleReadings.map((r, i) => (
          <ServiceItem
            key={i}
            label={`${r.testament} Reading — ${r.reference}`}
            value={`Read by: ${r.reader}`}
            icon="book"
          />
        ))}
        {data.offertoryHymn ? (
          <ServiceItem
            label="Offertory Hymn"
            value={`${data.offertoryHymn.hymnBook} No. ${data.offertoryHymn.hymnNumber}`}
            subValue={data.offertoryHymn.hymnTitle}
            icon="musical-notes-outline"
          />
        ) : null}
        <ServiceItem
          label="Sermon"
          value={data.sermonTopic}
          subValue={`${data.preacher} — ${data.sermonScripture}`}
          icon="mic-outline"
          highlight
        />
        <ServiceItem
          label="Recessional Hymn"
          value={`${data.recessionalHymn.hymnBook} No. ${data.recessionalHymn.hymnNumber}`}
          subValue={data.recessionalHymn.hymnTitle}
          icon="musical-notes-outline"
        />
        {data.notices ? (
          <ServiceItem
            label="Notices"
            value={data.notices}
            icon="megaphone-outline"
          />
        ) : null}
      </View>
    </ScrollView>
  );
}

// A single row inside the Order of Service — label, icon, value and optional sub-value.
// The sermon row uses highlight=true to make it stand out in navy blue.
function ServiceItem({
  label, value, subValue, icon, highlight,
}: {
  label: string;
  value: string;
  subValue?: string;
  icon: any;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.serviceItem, highlight && styles.serviceItemHighlight]}>
      <View style={[styles.serviceItemIcon, highlight && styles.serviceItemIconHighlight]}>
        <Ionicons
          name={icon}
          size={18}
          color={highlight ? Colors.white : Colors.primary}
        />
      </View>
      <View style={styles.serviceItemContent}>
        <Text style={[styles.serviceItemLabel, highlight && styles.serviceItemLabelHL]}>
          {label}
        </Text>
        <Text style={[styles.serviceItemValue, highlight && styles.serviceItemValueHL]}>
          {value}
        </Text>
        {subValue ? (
          <Text style={[styles.serviceItemSub, highlight && styles.serviceItemSubHL]}>
            {subValue}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

// ─── Hymns View ───────────────────────────────────────────────────────────────
// Searchable list of all hymns. Tapping a hymn opens the full lyrics screen.
function HymnsView() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [searchActive, setSearchActive] = useState('');
  const { data: hymns, loading } = useHymns(searchActive);

  return (
    <View style={{ flex: 1 }}>
      {/* Search bar */}
      <View style={styles.subSearchWrap}>
        <Text style={styles.searchLabel}>Search For Hymns</Text>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={Colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="Search by title, book or number..."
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

      {loading ? (
        <ActivityIndicator
          size="large"
          color={Colors.primary}
          style={{ marginTop: Spacing.xl }}
        />
      ) : (
        <FlatList
          data={hymns}
          keyExtractor={h => h.id}
          contentContainerStyle={styles.hymnList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.hymnRow}
              onPress={() => router.push(`/hymn/${item.id}`)}
              activeOpacity={0.75}
            >
              <Text style={styles.hymnRowText} numberOfLines={1}>
                {item.hymnBook} No. {item.hymnNumber} — {item.title}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="musical-notes-outline" size={40} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No hymns found.</Text>
              <Text style={styles.emptySubText}>
                Hymns will appear here once the admin uploads them.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

// ─── Sermons View ─────────────────────────────────────────────────────────────
// Shows all sermons grouped by their series title.
// Tapping a sermon opens the full sermon detail screen.
function SermonsView() {
  const router = useRouter();
  const { data: sermons, loading } = useSermons();

  if (loading) {
    return (
      <ActivityIndicator
        size="large"
        color={Colors.primary}
        style={{ marginTop: Spacing.xxl }}
      />
    );
  }

  // Group sermons by their series title
  const grouped: Record<string, Sermon[]> = {};
  sermons.forEach(s => {
    if (!grouped[s.seriesTitle]) grouped[s.seriesTitle] = [];
    grouped[s.seriesTitle].push(s);
  });

  return (
    <ScrollView contentContainerStyle={styles.sermonList}>
      {Object.entries(grouped).map(([series, items]) => (
        <View key={series} style={styles.sermonGroup}>
          {/* Series header bar */}
          <Text style={styles.sermonGroupTitle}>{series}</Text>

          {/* Individual sermons in this series */}
          {items.map(sermon => (
            <TouchableOpacity
              key={sermon.id}
              style={styles.sermonCard}
              onPress={() => router.push(`/sermon/${sermon.id}`)}
              activeOpacity={0.85}
            >
              {sermon.imageUrl ? (
                <Image
                  source={{ uri: sermon.imageUrl }}
                  style={styles.sermonThumb}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.sermonThumb, styles.sermonThumbPlaceholder]}>
                  <Ionicons name="book-outline" size={28} color={Colors.accent} />
                </View>
              )}
              <View style={styles.sermonInfo}>
                <Text style={styles.sermonTitle} numberOfLines={2}>
                  {sermon.title}
                </Text>
                <Text style={styles.sermonPreacher}>{sermon.preacher}</Text>
                <View style={styles.sermonScripturePill}>
                  <Text style={styles.sermonScriptureText}>{sermon.scripture}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>
      ))}

      {sermons.length === 0 && (
        <View style={styles.emptyBox}>
          <Ionicons name="book-outline" size={40} color={Colors.textMuted} />
          <Text style={styles.emptyText}>No sermons uploaded yet.</Text>
          <Text style={styles.emptySubText}>
            Sermons will appear here once the admin uploads them.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

// ─── Main Library Screen ──────────────────────────────────────────────────────
export default function LibraryScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('order');
  const { data: orderData, loading: orderLoading } = useCurrentOrderOfService();

  const TABS: { key: Tab; label: string; icon: any }[] = [
    { key: 'order', label: 'Order of Service', icon: 'list-outline' },
    { key: 'hymns', label: 'Hymns', icon: 'musical-notes-outline' },
    { key: 'sermons', label: 'Sermons', icon: 'mic-outline' },
  ];

  return (
    <View style={styles.container}>

      {/* Top header bar */}
      <AppHeader title="Library" />

      {/* The 3 sub-tab buttons */}
      <View style={styles.tabsRow}>
        {TABS.map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.subTab, activeTab === t.key && styles.subTabActive]}
            onPress={() => setActiveTab(t.key)}
          >
            <Ionicons
              name={t.icon}
              size={15}
              color={activeTab === t.key ? Colors.white : Colors.primary}
            />
            <Text
              style={[
                styles.subTabText,
                activeTab === t.key && styles.subTabTextActive,
              ]}
            >
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content area — switches based on active tab */}
      <View style={styles.content}>
        {activeTab === 'order' && (
          orderLoading ? (
            <ActivityIndicator
              size="large"
              color={Colors.primary}
              style={{ marginTop: Spacing.xxl }}
            />
          ) : orderData ? (
            <OrderOfServiceView data={orderData} />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="document-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyText}>
                No order of service published yet.
              </Text>
              <Text style={styles.emptySubText}>
                The admin will upload the Sunday program before the service.
              </Text>
            </View>
          )
        )}
        {activeTab === 'hymns' && <HymnsView />}
        {activeTab === 'sermons' && <SermonsView />}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flex: 1 },

  tabsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  subTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  subTabActive: { backgroundColor: Colors.primary },
  subTabText: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  subTabTextActive: { color: Colors.white },

  // Order of Service styles
  orderContent: { padding: Spacing.base, paddingBottom: Spacing.xxxl },
  orderHeaderCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    ...Shadow.md,
  },
  orderChurchName: {
    color: Colors.accent,
    fontSize: FontSize.sm,
    fontWeight: '800',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  orderChurchSub: {
    color: Colors.white,
    fontSize: FontSize.xl,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 4,
  },
  orderDivider: {
    width: 60,
    height: 2,
    backgroundColor: Colors.accent,
    marginVertical: Spacing.md,
    borderRadius: 1,
  },
  orderDate: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: FontSize.base,
    marginBottom: 4,
  },
  orderServiceType: {
    color: Colors.accentLight,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  orderTheme: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: FontSize.sm,
    marginTop: 6,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  orderItems: { gap: Spacing.sm },
  serviceItem: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    gap: Spacing.md,
    ...Shadow.sm,
  },
  serviceItemHighlight: { backgroundColor: Colors.primary },
  serviceItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceItemIconHighlight: { backgroundColor: 'rgba(255,255,255,0.2)' },
  serviceItemContent: { flex: 1 },
  serviceItemLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  serviceItemLabelHL: { color: 'rgba(255,255,255,0.7)' },
  serviceItemValue: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  serviceItemValueHL: { color: Colors.white },
  serviceItemSub: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  serviceItemSubHL: { color: 'rgba(255,255,255,0.8)' },

  // Hymns styles
  subSearchWrap: { padding: Spacing.base, paddingBottom: Spacing.sm },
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
  hymnList: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.xxxl },
  hymnRow: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },
  hymnRowText: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    marginRight: Spacing.sm,
  },

  // Sermons styles
  sermonList: { padding: Spacing.base, paddingBottom: Spacing.xxxl },
  sermonGroup: { marginBottom: Spacing.xl },
  sermonGroupTitle: {
    fontSize: FontSize.base,
    fontWeight: '800',
    color: Colors.white,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sermonCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  sermonThumb: { width: 80, height: 80 },
  sermonThumbPlaceholder: {
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sermonInfo: { flex: 1, padding: Spacing.md },
  sermonTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  sermonPreacher: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 3,
  },
  sermonScripturePill: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.round,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
  sermonScriptureText: { color: Colors.white, fontSize: 11, fontWeight: '700' },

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