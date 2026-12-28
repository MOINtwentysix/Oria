import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Dimensions,
  Platform,
} from 'react-native';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  MapPin,
  LocateFixed,
  SlidersHorizontal,
  Heart,
  Bookmark,
  CheckCircle2,
  Clock,
  Navigation,
} from 'lucide-react-native';
import { OriaMap } from '@/components/OriaMap';
import { CategoryIcon } from '@/components/CategoryIcon';
import { BottomSheet } from '@/components/BottomSheet';
import { FeedbackOverlay } from '@/components/FeedbackOverlay';
import { useOria } from '@/lib/store';
import { CATEGORY_LABELS } from '@/lib/seed';
import type { Place, PlaceCategory } from '@/lib/db/schema';
import { Colors, Fonts, Radii, Shadows, Spacing } from '@/constants/theme';

const CARD_WIDTH = Math.min(Dimensions.get('window').width, 430) - 72;

const FILTER_CATEGORIES: Array<{ id: PlaceCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'cafe', label: 'Café' },
  { id: 'bakery', label: 'Bakery' },
  { id: 'wine', label: 'Wine' },
  { id: 'food', label: 'Dining' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'garden', label: 'Garden' },
  { id: 'view', label: 'View' },
];

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const {
    places,
    likedIds,
    visitedIds,
    collections,
    locationLabel,
    coords,
    mapAppearance,
    selectedCategory,
    isLoadingPlaces,
    placesError,
    setSelectedCategory,
    setLocation,
    toggleLike,
    toggleVisited,
    togglePlaceInCollection,
    refreshPlacesForBounds,
  } = useOria();

  const locateUser = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation('Current location', pos.coords.latitude, pos.coords.longitude);
    } catch {
      // Keep current map coordinates if permission denied or unavailable
    }
  }, [setLocation]);

  useEffect(() => {
    locateUser();
  }, [locateUser]);

  const [selectedId, setSelectedId] = useState<string>(places[0]?.osm_id ?? '');
  const [detailPlace, setDetailPlace] = useState<Place | null>(null);
  const [filterVisible, setFilterVisible] = useState(false);
  const [saveSheetPlace, setSaveSheetPlace] = useState<Place | null>(null);
  const [feedback, setFeedback] = useState<{ title: string; subtitle: string } | null>(null);
  const listRef = useRef<FlatList<Place>>(null);

  const visiblePlaces = useMemo(() => {
    const filtered =
      selectedCategory === 'all' ? places : places.filter((p) => p.category === selectedCategory);
    return [...filtered].sort((a, b) => b.like_count - a.like_count);
  }, [places, selectedCategory]);

  const handleSelectPin = (place: Place) => {
    setSelectedId(place.osm_id);
    const idx = visiblePlaces.findIndex((p) => p.osm_id === place.osm_id);
    if (idx >= 0) {
      listRef.current?.scrollToIndex({ index: idx, animated: true, viewPosition: 0.5 });
    }
  };

  return (
    <View style={styles.container}>
      {/* Full-screen Map */}
      <OriaMap
        places={visiblePlaces}
        selectedId={selectedId}
        center={coords}
        appearance={mapAppearance}
        onSelectPlace={handleSelectPin}
        onBoundsChange={refreshPlacesForBounds}
      />

      {/* Subtle Live Fetching / Error Indicator */}
      {(isLoadingPlaces || placesError) && (
        <View style={[styles.statusPillWrap, { top: Math.max(insets.top, 20) + 58 }]} pointerEvents="none">
          <View style={styles.statusPill}>
            <Text style={styles.statusPillText}>
              {isLoadingPlaces ? 'Searching nearby…' : 'OpenStreetMap busy — move map to retry'}
            </Text>
          </View>
        </View>
      )}

      {/* Top Floating Controls */}
      <View style={[styles.topBar, { top: Math.max(insets.top, 20) + 8 }]} pointerEvents="box-none">
        <Pressable style={styles.locationPill} onPress={() => setFilterVisible(true)}>
          <MapPin size={14} color={Colors.obsidian} strokeWidth={1.6} />
          <Text style={styles.locationText}>{locationLabel}</Text>
        </Pressable>

        <View style={styles.topActions}>
          <Pressable
            style={styles.glassIconBtn}
            onPress={locateUser}
            accessibilityLabel="Recenter map"
          >
            <LocateFixed size={18} color={Colors.obsidian} strokeWidth={1.5} />
          </Pressable>
          <Pressable
            style={styles.glassIconBtn}
            onPress={() => setFilterVisible(true)}
            accessibilityLabel="Filter places"
          >
            <SlidersHorizontal size={18} color={Colors.obsidian} strokeWidth={1.5} />
          </Pressable>
        </View>
      </View>

      {/* Bottom Swipeable Preview Cards */}
      <View
        style={[
          styles.cardsWrap,
          {
            bottom:
              Platform.OS === 'web'
                ? Math.max(insets.bottom, 16) + 70
                : Math.max(insets.bottom, 16) + 28,
          },
        ]}
        pointerEvents="box-none"
      >
        <FlatList
          ref={listRef}
          data={visiblePlaces}
          keyExtractor={(item) => item.osm_id}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={CARD_WIDTH + 12}
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
          onScrollToIndexFailed={() => {}}
          renderItem={({ item }) => {
            const isLiked = likedIds.has(item.osm_id);
            const isSelected = item.osm_id === selectedId;

            return (
              <Pressable
                style={[styles.card, { width: CARD_WIDTH }, isSelected && styles.cardActive]}
                onPress={() => {
                  setSelectedId(item.osm_id);
                  setDetailPlace(item);
                }}
              >
                <View style={styles.cardIconBox}>
                  <CategoryIcon category={item.category} size={22} color={Colors.obsidian} />
                </View>

                <View style={styles.cardBody}>
                  {item.is_oria_recommended && (
                    <View style={styles.oriaPickRow}>
                      <View style={styles.oriaPickDot} />
                      <Text style={styles.oriaPickText}>ORIA PICK</Text>
                    </View>
                  )}
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.cardMeta} numberOfLines={1}>
                    {CATEGORY_LABELS[item.category]} · {item.neighborhood}
                  </Text>
                </View>

                <Pressable
                  style={styles.likePill}
                  hitSlop={8}
                  onPress={(e) => {
                    e.stopPropagation?.();
                    toggleLike(item.osm_id);
                  }}
                >
                  <Heart
                    size={15}
                    color={Colors.obsidian}
                    fill={isLiked ? Colors.obsidian : 'transparent'}
                    strokeWidth={1.6}
                  />
                  <Text style={styles.likeCount}>{item.like_count}</Text>
                </Pressable>
              </Pressable>
            );
          }}
        />
      </View>

      {/* Filter Bottom Sheet */}
      <BottomSheet visible={filterVisible} onClose={() => setFilterVisible(false)}>
        <Text style={styles.sheetTitle}>Filter places</Text>
        <Text style={styles.sheetSubtitle}>Choose a calm category to surface on the map.</Text>
        <View style={styles.chipGrid}>
          {FILTER_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => {
                  setSelectedCategory(cat.id);
                  setFilterVisible(false);
                }}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>

      {/* Place Details Bottom Sheet */}
      <BottomSheet visible={Boolean(detailPlace)} onClose={() => setDetailPlace(null)}>
        {detailPlace && (
          <View>
            <View style={styles.detailHeader}>
              <View style={styles.detailIconBox}>
                <CategoryIcon category={detailPlace.category} size={24} color={Colors.obsidian} />
              </View>
              <View style={{ flex: 1 }}>
                {detailPlace.is_oria_recommended && (
                  <View style={styles.oriaPickRow}>
                    <View style={styles.oriaPickDot} />
                    <Text style={styles.oriaPickText}>ORIA PICK</Text>
                  </View>
                )}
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

            <View style={styles.detailActions}>
              <Pressable
                style={[
                  styles.actionBtn,
                  likedIds.has(detailPlace.osm_id) && styles.actionBtnActive,
                ]}
                onPress={() => toggleLike(detailPlace.osm_id)}
              >
                <Heart
                  size={16}
                  color={likedIds.has(detailPlace.osm_id) ? Colors.white : Colors.obsidian}
                  fill={likedIds.has(detailPlace.osm_id) ? Colors.white : 'transparent'}
                  strokeWidth={1.6}
                />
                <Text
                  style={[
                    styles.actionBtnText,
                    likedIds.has(detailPlace.osm_id) && styles.actionBtnTextActive,
                  ]}
                >
                  {likedIds.has(detailPlace.osm_id) ? 'Liked' : 'Like'} ({detailPlace.like_count})
                </Text>
              </Pressable>

              <Pressable
                style={styles.actionBtn}
                onPress={() => {
                  const p = detailPlace;
                  setDetailPlace(null);
                  setSaveSheetPlace(p);
                }}
              >
                <Bookmark size={16} color={Colors.obsidian} strokeWidth={1.6} />
                <Text style={styles.actionBtnText}>Save</Text>
              </Pressable>
            </View>

            <Pressable
              style={styles.visitedBtn}
              onPress={() => {
                toggleVisited(detailPlace.osm_id);
                setDetailPlace(null);
                setFeedback({
                  title: 'Noted',
                  subtitle: visitedIds.has(detailPlace.osm_id)
                    ? `Removed ${detailPlace.name} from visited.`
                    : `${detailPlace.name} added to your visited places.`,
                });
              }}
            >
              <CheckCircle2 size={16} color={Colors.white} strokeWidth={1.6} />
              <Text style={styles.visitedBtnText}>
                {visitedIds.has(detailPlace.osm_id) ? 'Visited' : 'Mark as visited'}
              </Text>
            </Pressable>
          </View>
        )}
      </BottomSheet>

      {/* Save to List Bottom Sheet */}
      <BottomSheet visible={Boolean(saveSheetPlace)} onClose={() => setSaveSheetPlace(null)}>
        {saveSheetPlace && (
          <View>
            <Text style={styles.sheetTitle}>Save to a list</Text>
            <Text style={styles.sheetSubtitle}>{saveSheetPlace.name}</Text>
            <View style={{ gap: 10, marginTop: 12 }}>
              {collections.map((col) => {
                const saved = col.place_ids.includes(saveSheetPlace.osm_id);
                return (
                  <Pressable
                    key={col.id}
                    style={[styles.listRow, saved && styles.listRowActive]}
                    onPress={() => {
                      togglePlaceInCollection(col.id, saveSheetPlace.osm_id);
                      setSaveSheetPlace(null);
                      setFeedback({
                        title: 'Saved',
                        subtitle: `${saveSheetPlace.name} is now in "${col.title}".`,
                      });
                    }}
                  >
                    <View>
                      <Text style={styles.listRowTitle}>{col.title}</Text>
                      <Text style={styles.cardMeta}>
                        {col.place_ids.length} {col.place_ids.length === 1 ? 'place' : 'places'} · {col.category_label}
                      </Text>
                    </View>
                    <Bookmark
                      size={18}
                      color={Colors.obsidian}
                      fill={saved ? Colors.obsidian : 'transparent'}
                      strokeWidth={1.5}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </BottomSheet>

      {/* Feedback Confirmation Overlay */}
      <FeedbackOverlay
        visible={Boolean(feedback)}
        title={feedback?.title ?? 'Saved'}
        subtitle={feedback?.subtitle ?? ''}
        onDone={() => setFeedback(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 40,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: Radii.pill,
    backgroundColor: Colors.glassBg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...(Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' } as any)
      : {}),
    ...Shadows.soft,
  },
  locationText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.obsidian,
  },
  topActions: {
    flexDirection: 'row',
    gap: 8,
  },
  glassIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glassBg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...(Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' } as any)
      : {}),
    ...Shadows.soft,
  },
  statusPillWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 38,
  },
  statusPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    backgroundColor: Colors.glassBg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.soft,
  },
  statusPillText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.secondary,
  },
  cardsWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 35,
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
  cardActive: {
    borderColor: Colors.obsidian,
  },
  cardIconBox: {
    width: 56,
    height: 56,
    borderRadius: Radii.md,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 2,
  },
  oriaPickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 1,
  },
  oriaPickDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Colors.obsidian,
  },
  oriaPickText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 9,
    letterSpacing: 1,
    color: Colors.obsidian,
  },
  cardTitle: {
    fontFamily: Fonts.serif,
    fontSize: 19,
    color: Colors.obsidian,
    letterSpacing: -0.2,
  },
  cardMeta: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.secondary,
  },
  likePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 32,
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
  sheetTitle: {
    fontFamily: Fonts.serif,
    fontSize: 28,
    color: Colors.obsidian,
    marginBottom: 4,
  },
  sheetSubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.secondary,
    marginBottom: Spacing.lg,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 16,
    height: 40,
    borderRadius: Radii.pill,
    backgroundColor: Colors.surfaceContainer,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.obsidian,
    borderColor: Colors.obsidian,
  },
  filterChipText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.obsidian,
  },
  filterChipTextActive: {
    color: Colors.white,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: Spacing.lg,
  },
  detailIconBox: {
    width: 60,
    height: 60,
    borderRadius: Radii.md,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailTitle: {
    fontFamily: Fonts.serif,
    fontSize: 26,
    color: Colors.obsidian,
    letterSpacing: -0.3,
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
  detailActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  actionBtn: {
    flex: 1,
    height: 46,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnActive: {
    backgroundColor: Colors.obsidian,
    borderColor: Colors.obsidian,
  },
  actionBtnText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.obsidian,
  },
  actionBtnTextActive: {
    color: Colors.white,
  },
  visitedBtn: {
    height: 52,
    borderRadius: Radii.pill,
    backgroundColor: Colors.obsidian,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  visitedBtnText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 15,
    color: Colors.white,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: Radii.md,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  listRowActive: {
    borderColor: Colors.obsidian,
  },
  listRowTitle: {
    fontFamily: Fonts.serif,
    fontSize: 18,
    color: Colors.obsidian,
  },
});
