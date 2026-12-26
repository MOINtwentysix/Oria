import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OriaMap } from '@/components/OriaMap';
import { useOria } from '@/lib/store';
import { Colors, Fonts, Radii, Spacing } from '@/constants/theme';

export default function OnboardingLocationScreen() {
  const insets = useSafeAreaInsets();
  const { places, coords, setLocation, completeOnboarding } = useOria();

  const handleContinue = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({});
        setLocation('Nearby', pos.coords.latitude, pos.coords.longitude);
      }
    } catch {
      // Keep default Bremen coordinates gracefully
    }
    completeOnboarding();
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      {/* Map preview fading smoothly downward into #F6F4EE */}
      <View style={styles.mapWrap}>
        <OriaMap
          places={places.slice(0, 5)}
          center={coords}
          onSelectPlace={() => {}}
        />
        <LinearGradient
          colors={['rgba(246,244,238,0)', Colors.background]}
          style={styles.fadeOverlay}
          pointerEvents="none"
        />
      </View>

      <View
        style={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
      >
        <Text style={styles.step}>03 / 03</Text>
        <Text style={styles.headline}>Let’s locate you</Text>
        <Text style={styles.subtitle}>
          Enable location to discover quiet cafés, wine bars, and hidden gardens around you.
        </Text>

        <Pressable style={styles.cta} onPress={handleContinue}>
          <Text style={styles.ctaText}>Continue</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  mapWrap: {
    flex: 1,
    position: 'relative',
  },
  fadeOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 180,
  },
  content: {
    paddingHorizontal: Spacing.xxl,
    paddingTop: 12,
  },
  step: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    color: Colors.secondary,
    marginBottom: 10,
  },
  headline: {
    fontFamily: Fonts.serif,
    fontSize: 40,
    color: Colors.obsidian,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.secondary,
    marginBottom: 28,
  },
  cta: {
    height: 54,
    borderRadius: Radii.pill,
    backgroundColor: Colors.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 15,
    color: Colors.white,
  },
});
