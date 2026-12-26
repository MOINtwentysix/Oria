import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Heart, Trash2, Navigation, Clock, Globe, Lock } from 'lucide-react-native';
import { useOria } from '@/lib/store';
import { CategoryIcon } from '@/components/CategoryIcon';
import { BottomSheet } from '@/components/BottomSheet';
import { CATEGORY_LABELS } from '@/lib/seed';
import type { Place } from '@/lib/db/schema';
import { Colors, Fonts, Radii, Shadows, Spacing } from '@/constants/theme';

function formatPlaceCount(count: number) {
  return `${count} ${count === 1 ? 'place' : 'places'}`;
}

export default function CollectionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const {
    collections,
    places,
    likedIds,
    toggleLike,
    togglePlaceInCollection,
  } = useOria();

  const [detailPlace, setDetailPlace] = useState<Place | null>(null);

  const collection = useMemo(
    () => collections.find((c) => c.id === id),
    [collections, id]
  );

  const collectionPlaces = useMemo(() => {
    if (!collection) return [];
    return collection.place_ids
      .map((osmId) => places.find((p) => p.osm_id === osmId))
      .filter(Boolean) as Place[];
  }, [collection, places]);

  if (!collection) {
    return (
      <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) + 6 }]}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={19} color={Colors.obsidian} strokeWidth={1.5} />
          </Pressable>
        </View>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>List not found</Text>
          <Text style={styles.emptySub}>This collection may have been removed.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) + 6 }]}>
      <View style={styles.header}>
        <Pressable
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={19} color={Colors.obsidian} strokeWidth={1.5} />
        </Pressable>
        <View style={styles.visBadge}>
          {collection.is_public ? (
            <Globe size={13} color={Colors.secondary} strokeWidth={1.5} />
          ) : (
            <Lock size={13} color={Colors.secondary} strokeWidth={1.5} />
          )}
          <Text style={styles.visText}>{collection.is_public ? 'Public' : 'Private'}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.categoryLabel}>{collection.category_label.toUpperCase()}</Text>
        <Text style={styles.title}>{collection.title}</Text>
        <Text style={styles.count}>{formatPlaceCount(collectionPlaces.length)}</Text>

        {collectionPlaces.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No places yet</Text>
            <Text style={styles.emptySub}>
              Explore the map and save your favorite spots to this list.
            </Text>
            <Pressable style={styles.exploreBtn} onPress={() => router.push('/(tabs)')}>
              <Text style={styles.exploreBtnText}>Explore map</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            {collectionPlaces.map((place) => {
              const isLiked = likedIds.has(place.osm_id);
              return (
                <Pressable
                  key={place.osm_id}
                  style={styles.card}
                  onPress={() => setDetailPlace(place)}
                >
                  <View style={styles.iconBox}>
                    <CategoryIcon category={place.category} size={22} color={Colors.obsidian} />
                  </View>

                  <View style={styles.cardBody}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {place.name}
                    </Text>
                    <Text style={styles.cardMeta} numberOfLines={1}>
                      {CATEGORY_LABELS[place.category]} · {place.neighborhood}
                    </Text>
                  </View>

                  <View style={styles.cardActions}>
                    <Pressable
                      style={styles.likePill}
                      hitSlop={6}
                      onPress={(e) => {
                        e.stopPropagation?.();
                        toggleLike(place.osm_id);
                      }}
                    >
                      <Heart
                        size={13}
                        color={Colors.obsidian}
                        fill={isLiked ? Colors.obsidian : 'transparent'}
                        strokeWidth={1.6}
                      />
                      <Text style={styles.likeCount}>{place.like_count}</Text>
                    </Pressable>

                    <Pressable
                      style={styles.removeBtn}
                      hitSlop={6}
                      onPress={(e) => {
                        e.stopPropagation?.();
                        togglePlaceInCollection(collection.id, place.osm_id);
                      }}
                      accessibilityLabel={`Remove ${place.name}`}
                    >
                      <Trash2 size={15} color={Colors.secondary} strokeWidth={1.5} />
                    </Pressable>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <BottomSheet visible={Boolean(detailPlace)} onClose={() => setDetailPlace(null)}>
        {detailPlace && (
          <View>
            <View style={styles.detailHeader}>
              <View style={styles.detailIconBox}>
                <CategoryIcon category={detailPlace.category} size={24} color={Colors.obsidian} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.detailTitle}>{detailPlace.name}</Text>
                <Text style={styles.cardMeta}>
                  {CATEGORY_LABELS[detailPlace.category]} · {detailPlace.neighborhood},{' '}
                  {detailPlace.city}
                </Text>
              </View>
            </View>

            <View style={styles.detailMetaList}>
              {detailPlace.address && (
                <View style={styles.detailMetaRow}>
                  <Navigation size={15} color={Colors.secondary} strokeWidth={1.5} />
                  <Text style={styles.detailMetaText}>{detailPlace.address}</Text>
                </View>
              )}
              {detailPlace.opening_hours && (
                <View style={styles.detailMetaRow}>
                  <Clock size={15} color={Colors.secondary} strokeWidth={1.5} />
                  <Text style={styles.detailMetaText}>{detailPlace.opening_hours}</Text>
                </View>
              )}
            </View>

            <Pressable
              style={styles.exploreBtn}
              onPress={() => {
                setDetailPlace(null);
                router.push('/(tabs)');
              }}
            >
              <Text style={styles.exploreBtnText}>Open on map</Text>
            </Pressable>
          </View>
        )}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    height: 30,
    borderRadius: Radii.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  visText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.secondary,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  categoryLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.1,
    color: Colors.secondary,
    marginBottom: 6,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 38,
    lineHeight: 44,
    color: Colors.obsidian,
    letterSpacing: -0.5,
  },
  count: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.secondary,
    marginTop: 6,
    marginBottom: 24,
  },
  list: {
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: Radii.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.soft,
  },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: Radii.md,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontFamily: Fonts.serif,
    fontSize: 19,
    color: Colors.obsidian,
  },
  cardMeta: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.secondary,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  likePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    height: 30,
    borderRadius: Radii.pill,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  likeCount: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.obsidian,
  },
  removeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontFamily: Fonts.serif,
    fontSize: 24,
    color: Colors.obsidian,
  },
  emptySub: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.secondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  exploreBtn: {
    height: 48,
    paddingHorizontal: 28,
    borderRadius: Radii.pill,
    backgroundColor: Colors.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  exploreBtnText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.white,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: Spacing.lg,
  },
  detailIconBox: {
    width: 58,
    height: 58,
    borderRadius: Radii.md,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailTitle: {
    fontFamily: Fonts.serif,
    fontSize: 26,
    color: Colors.obsidian,
  },
  detailMetaList: {
    gap: 10,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  detailMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailMetaText: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: Colors.secondary,
    flex: 1,
  },
});
