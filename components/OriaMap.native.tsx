import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';
import { Colors, Fonts, Radii, Shadows } from '@/constants/theme';
import { CategoryIcon } from '@/components/CategoryIcon';
import type { OriaMapProps } from './OriaMap.types';

function getPinTier(likeCount: number): 'dot' | 'sm' | 'md' | 'lg' {
  if (likeCount === 0) return 'dot';
  if (likeCount < 10) return 'sm';
  if (likeCount < 50) return 'md';
  return 'lg';
}

function regionToBounds(r: Region) {
  return {
    south: r.latitude - r.latitudeDelta / 2,
    north: r.latitude + r.latitudeDelta / 2,
    west: r.longitude - r.longitudeDelta / 2,
    east: r.longitude + r.longitudeDelta / 2,
  };
}

export function OriaMap({
  places,
  selectedId,
  center,
  onSelectPlace,
  onBoundsChange,
  appearance = 'warm',
}: OriaMapProps) {
  const mapRef = useRef<MapView | null>(null);
  const initialRegion: Region = {
    latitude: center.lat,
    longitude: center.lng,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  };

  useEffect(() => {
    mapRef.current?.animateToRegion(
      {
        latitude: center.lat,
        longitude: center.lng,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      },
      450
    );
    onBoundsChange?.(
      regionToBounds({
        latitude: center.lat,
        longitude: center.lng,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      })
    );
  }, [center.lat, center.lng]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation
        showsCompass={false}
        showsMyLocationButton={false}
        showsPointsOfInterest={false}
        userInterfaceStyle="light"
        mapType={appearance === 'minimal' ? 'mutedStandard' : 'standard'}
        onRegionChangeComplete={(region) => onBoundsChange?.(regionToBounds(region))}
      >
        {places.map((place) => {
          const isSelected = place.osm_id === selectedId;
          const tier = getPinTier(place.like_count);
          const isDot = tier === 'dot';
          const pillHeight = tier === 'dot' ? 28 : tier === 'sm' ? 32 : tier === 'md' ? 38 : 44;

          return (
            <Marker
              key={place.osm_id}
              coordinate={{ latitude: place.lat, longitude: place.lng }}
              onPress={() => onSelectPlace(place)}
              tracksViewChanges={false}
              zIndex={isSelected ? 30 : tier === 'lg' ? 20 : 10}
            >
              <View
                style={[
                  styles.pinBase,
                  {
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
                  },
                  tier === 'md' || tier === 'lg' || isSelected ? Shadows.medium : Shadows.pin,
                ]}
              >
                <CategoryIcon
                  category={place.category}
                  size={isDot ? 13 : tier === 'sm' ? 14 : tier === 'md' ? 15 : 16}
                  color={isSelected ? Colors.white : Colors.obsidian}
                  strokeWidth={1.6}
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
              </View>
            </Marker>
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAE6DC',
  },
  map: {
    flex: 1,
  },
  pinBase: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  pinText: {
    fontFamily: Fonts.sansMedium,
    letterSpacing: -0.2,
  },
});
