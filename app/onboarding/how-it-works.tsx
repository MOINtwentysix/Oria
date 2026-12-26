import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Coffee, Wine, Croissant } from 'lucide-react-native';
import { Colors, Fonts, Radii, Shadows, Spacing } from '@/constants/theme';

export default function OnboardingHowItWorksScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, 24) + 28, paddingBottom: Math.max(insets.bottom, 24) + 12 },
      ]}
    >
      <View>
        <Text style={styles.step}>02 / 03</Text>
        <Text style={styles.headline}>Ranked by love, not ads.</Text>
        <Text style={styles.subtitle}>
          Places scale quietly by community likes—no paid listings, no noisy star ratings.
        </Text>

        <View style={styles.legend}>
          <View style={styles.row}>
            <View style={styles.pinDot}>
              <Coffee size={13} color={Colors.obsidian} strokeWidth={1.5} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Quiet gem (0 likes)</Text>
              <Text style={styles.rowDesc}>A minimal dot waiting to be discovered.</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.pinLiked}>
              <Wine size={15} color={Colors.obsidian} strokeWidth={1.5} />
              <Text style={styles.pinText}>24</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Community loved</Text>
              <Text style={styles.rowDesc}>Pins grow gently as more people like them.</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.pinPick}>
              <Croissant size={15} color={Colors.obsidian} strokeWidth={1.5} />
              <Text style={styles.pinText}>84</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Oria Pick</Text>
              <Text style={styles.rowDesc}>Hairline border & soft sunrise warmth.</Text>
            </View>
          </View>
        </View>
      </View>

      <Pressable style={styles.cta} onPress={() => router.push('/onboarding/location')}>
        <Text style={styles.ctaText}>Continue</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.xxl,
    justifyContent: 'space-between',
  },
  step: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    color: Colors.secondary,
    marginBottom: 14,
  },
  headline: {
    fontFamily: Fonts.serif,
    fontSize: 40,
    lineHeight: 46,
    color: Colors.obsidian,
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  subtitle: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.secondary,
    marginBottom: 32,
  },
  legend: {
    gap: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.lg,
    padding: 16,
  },
  pinDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinLiked: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: Radii.pill,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    ...Shadows.pin,
  },
  pinPick: {
    height: 40,
    paddingHorizontal: 13,
    borderRadius: Radii.pill,
    backgroundColor: '#FFF6F0',
    borderWidth: 1,
    borderColor: Colors.obsidian,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    ...Shadows.pin,
  },
  pinText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.obsidian,
  },
  rowTitle: {
    fontFamily: Fonts.serif,
    fontSize: 19,
    color: Colors.obsidian,
  },
  rowDesc: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: Colors.secondary,
    marginTop: 2,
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
