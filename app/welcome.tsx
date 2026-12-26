import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, Radii, Spacing } from '@/constants/theme';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={[Colors.sunriseStart, Colors.sunriseMid, Colors.background]}
      locations={[0, 0.42, 0.88]}
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, 24), paddingBottom: Math.max(insets.bottom, 24) + 12 },
      ]}
    >
      <View style={styles.center}>
        <Text style={styles.wordmark}>Oria</Text>
        <Text style={styles.byline}>by M26 Group</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.terms}>
          Calm place discovery powered by OpenStreetMap and community likes.
        </Text>
        <Pressable style={styles.cta} onPress={() => router.push('/login')}>
          <Text style={styles.ctaText}>Get started</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xxl,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontFamily: Fonts.serif,
    fontSize: 64,
    color: Colors.obsidian,
    letterSpacing: -1.5,
  },
  byline: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    letterSpacing: 1.4,
    color: Colors.secondary,
    marginTop: 6,
    textTransform: 'uppercase',
  },
  footer: {
    gap: 18,
    alignItems: 'center',
  },
  terms: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.secondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  cta: {
    width: '100%',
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
