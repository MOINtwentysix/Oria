import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Colors, Fonts, Radii, Shadows } from '@/constants/theme';
import { CategoryIcon } from '@/components/CategoryIcon';
import type { OriaMapProps } from './OriaMap.types';

function getPinTier(likeCount: number): 'dot' | 'sm' | 'md' | 'lg' {
  if (likeCount === 0) return 'dot';
  if (likeCount < 10) return 'sm';
  if (likeCount < 50) return 'md';
  return 'lg';
}

/**
 * Native-ready map surface with scaled cream pill pins.
 * Replace the background canvas with `react-native-maps` MapView in EAS native builds.
 */
export function OriaMap({
  places,
  selectedId,
  center,
  onSelectPlace,
  onBoundsChange,
  appearance = 'warm',
}: OriaMapProps) {
  const latSpan = 0.018;
  const lngSpan = 0.036;

  useEffect(() => {
    if (!onBoundsChange) return;
    onBoundsChange({
      south: center.lat - latSpan / 2,
      west: center.lng - lngSpan / 2,
      north: center.lat + latSpan / 2,
      east: center.lng + lngSpan / 2,
    });
  }, [center.lat, center.lng, onBoundsChange]);

  return (
    <View style={[styles.container, appearance === 'minimal' && styles.minimalBg]}>
      {/* Subtle architectural street grid lines */}
      <View style={styles.gridOverlay} pointerEvents="none">
        {[15, 30, 48, 66, 82].map((pct) => (
          <View key={`h-${pct}`} style={[styles.gridLineH, { top: `${pct}%` }]} />
        ))}
        {[18, 38, 56, 74, 88].map((pct) => (
          <View key={`v-${pct}`} style={[styles.gridLineV, { left: `${pct}%` }]} />
        ))}
        <View style={styles.riverCurve} />
      </View>

      {/* Scaled Community-Ranked Pins */}
      {places.map((place) => {
        const isSelected = place.osm_id === selectedId;
        const tier = getPinTier(place.like_count);
        const relX = ((place.lng - (center.lng - lngSpan / 2)) / lngSpan) * 100;
        const relY = (1 - (place.lat - (center.lat - latSpan / 2)) / latSpan) * 100;
        const left = `${Math.max(10, Math.min(88, relX))}%` as const;
        const top = `${Math.max(14, Math.min(62, relY))}%` as const;

        const isDot = tier === 'dot';
        const pillHeight = tier === 'dot' ? 26 : tier === 'sm' ? 32 : tier === 'md' ? 38 : 44;

        return (
          <Pressable
            key={place.osm_id}
            onPress={() => onSelectPlace(place)}
            style={[
              styles.pinBase,
              {
                left,
                top,
                height: pillHeight,
                minWidth: isDot ? pillHeight : undefined,
                paddingHorizontal: isDot ? 0 : tier === 'sm' ? 10 : tier === 'md' ? 12 : 14,
                backgroundColor: isSelected
                  ? Colors.obsidian
                  : place.is_oria_recommended
                  ? '#FFF6F0'
                  : Colors.background,
                borderColor: isSelected
                  ? Colors.obsidian
                  : place.is_oria_recommended
                  ? Colors.obsidian
                  : Colors.border,
                zIndex: isSelected ? 30 : tier === 'lg' ? 20 : 10,
              },
              tier === 'md' || tier === 'lg' || isSelected ? Shadows.medium : Shadows.pin,
            ]}
          >
            <CategoryIcon
              category={place.category}
              size={isDot ? 13 : tier === 'sm' ? 14 : tier === 'md' ? 15 : 16}
              color={isSelected ? Colors.white : Colors.obsidian}
              strokeWidth={1.5}
            />
            {!isDot && (
              <Text
                style={[
                  styles.pinText,
                  {
                    fontSize: tier === 'sm' ? 12 : tier === 'md' ? 13 : 14,
                    color: isSelected ? Colors.white : Colors.obsidian,
                  },
                ]}
              >
                {place.like_count}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAE6DC',
    position: 'relative',
    overflow: 'hidden',
  },
  minimalBg: {
    backgroundColor: '#F0EEE9',
  },
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.65)',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1.5,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  riverCurve: {
    position: 'absolute',
    width: '140%',
    height: 64,
    backgroundColor: 'rgba(214, 221, 224, 0.55)',
    top: '44%',
    left: '-20%',
    transform: [{ rotate: '-12deg' }],
    borderRadius: 40,
  },
  pinBase: {
    position: 'absolute',
    borderRadius: Radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    transform: [{ translateX: -18 }, { translateY: -18 }],
  },
  pinText: {
    fontFamily: Fonts.sansMedium,
    letterSpacing: -0.2,
  },
});
