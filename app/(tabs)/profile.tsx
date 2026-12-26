import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Share2, Settings, Heart } from 'lucide-react-native';
import { useOria } from '@/lib/store';
import { CategoryIcon } from '@/components/CategoryIcon';
import { CATEGORY_LABELS } from '@/lib/seed';
import { Colors, Fonts, Radii, Shadows, Spacing } from '@/constants/theme';

type ProfileTab = 'lists' | 'saved' | 'visited';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, collections, places, likedIds, visitedIds } = useOria();
  const [activeTab, setActiveTab] = useState<ProfileTab>('lists');

  const savedPlaces = places.filter((p) => likedIds.has(p.osm_id));
  const visitedPlaces = places.filter((p) => visitedIds.has(p.osm_id));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 96 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Atmospheric Sunrise Header */}
      <LinearGradient
        colors={[Colors.sunriseStart, Colors.sunriseMid, Colors.background]}
        locations={[0, 0.45, 1]}
        style={[styles.headerGradient, { paddingTop: Math.max(insets.top, 14) + 12 }]}
      >
        <View style={styles.topButtons}>
          <Pressable style={styles.circleBtn} accessibilityLabel="Share profile">
            <Share2 size={17} color={Colors.obsidian} strokeWidth={1.5} />
          </Pressable>
          <Pressable
            style={styles.circleBtn}
            onPress={() => router.push('/settings')}
            accessibilityLabel="Settings"
          >
            <Settings size={18} color={Colors.obsidian} strokeWidth={1.5} />
          </Pressable>
        </View>
      </LinearGradient>

      {/* Avatar overlapping fade */}
      <View style={styles.profileInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarInitial}>
            {(user?.display_name ?? 'E').charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.name}>{user?.display_name ?? 'Guest'}</Text>
        <Text style={styles.handle}>@{user?.username ?? 'guest'}</Text>

        {/* Stats Row */}
        <Text style={styles.stats}>
          {likedIds.size} Saved · {collections.length} Lists · {visitedIds.size} Visited
        </Text>
      </View>

      {/* Underline Tabs */}
      <View style={styles.tabsRow}>
        {(['lists', 'saved', 'visited'] as ProfileTab[]).map((tab) => {
          const active = activeTab === tab;
          const label = tab.charAt(0).toUpperCase() + tab.slice(1);
          return (
            <Pressable
              key={tab}
              style={[styles.tabBtn, active && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* 2-Column Editorial Grid */}
      <View style={styles.grid}>
        {activeTab === 'lists' &&
          collections.map((col) => (
            <Pressable
              key={col.id}
              style={styles.gridCard}
              onPress={() => router.push(`/collection/${col.id}` as any)}
            >
              <Text style={styles.gridMeta}>{col.category_label.toUpperCase()}</Text>
              <View>
                <Text style={styles.gridTitle} numberOfLines={2}>
                  {col.title}
                </Text>
                <Text style={styles.gridSub}>
                  {col.place_ids.length} {col.place_ids.length === 1 ? 'place' : 'places'}
                </Text>
              </View>
            </Pressable>
          ))}

        {activeTab === 'saved' &&
          savedPlaces.map((place) => (
            <View key={place.osm_id} style={styles.gridCard}>
              <View style={styles.cardTopRow}>
                <CategoryIcon category={place.category} size={18} color={Colors.obsidian} />
                <View style={styles.miniLike}>
                  <Heart size={11} color={Colors.obsidian} fill={Colors.obsidian} />
                  <Text style={styles.miniLikeText}>{place.like_count}</Text>
                </View>
              </View>
              <View>
                <Text style={styles.gridTitle} numberOfLines={2}>
                  {place.name}
                </Text>
                <Text style={styles.gridSub}>
                  {CATEGORY_LABELS[place.category]} · {place.neighborhood}
                </Text>
              </View>
            </View>
          ))}

        {activeTab === 'visited' &&
          visitedPlaces.map((place) => (
            <View key={place.osm_id} style={styles.gridCard}>
              <CategoryIcon category={place.category} size={18} color={Colors.obsidian} />
              <View>
                <Text style={styles.gridTitle} numberOfLines={2}>
                  {place.name}
                </Text>
                <Text style={styles.gridSub}>{place.neighborhood}</Text>
              </View>
            </View>
          ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerGradient: {
    height: 150,
    paddingHorizontal: 20,
  },
  topButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    alignItems: 'center',
    marginTop: -44,
    paddingHorizontal: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    ...Shadows.soft,
  },
  avatarInitial: {
    fontFamily: Fonts.serif,
    fontSize: 36,
    color: Colors.obsidian,
  },
  name: {
    fontFamily: Fonts.serif,
    fontSize: 32,
    color: Colors.obsidian,
    letterSpacing: -0.4,
  },
  handle: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: Colors.secondary,
    marginTop: 2,
  },
  stats: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.obsidian,
    marginTop: 14,
  },
  tabsRow: {
    flexDirection: 'row',
    marginTop: 24,
    marginHorizontal: 20,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: {
    borderBottomColor: Colors.obsidian,
  },
  tabText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.secondary,
  },
  tabTextActive: {
    fontFamily: Fonts.sansMedium,
    color: Colors.obsidian,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  gridCard: {
    width: '48%',
    height: 150,
    borderRadius: Radii.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 15,
    justifyContent: 'space-between',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  miniLike: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  miniLikeText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    color: Colors.obsidian,
  },
  gridMeta: {
    fontFamily: Fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 0.9,
    color: Colors.secondary,
  },
  gridTitle: {
    fontFamily: Fonts.serif,
    fontSize: 19,
    lineHeight: 23,
    color: Colors.obsidian,
  },
  gridSub: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.secondary,
    marginTop: 2,
  },
});
