import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { INTEREST_OPTIONS } from '@/lib/seed';
import { useOria } from '@/lib/store';
import { Colors, Fonts, Radii, Spacing } from '@/constants/theme';

export default function OnboardingInterestsScreen() {
  const insets = useSafeAreaInsets();
  const { interests, setInterests } = useOria();
  const [selected, setSelected] = useState<string[]>(interests);

  const toggle = (item: string) => {
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, 24) + 28, paddingBottom: Math.max(insets.bottom, 24) + 12 },
      ]}
    >
      <View>
        <Text style={styles.step}>01 / 03</Text>
        <Text style={styles.headline}>What draws you in?</Text>
        <Text style={styles.subtitle}>
          Select a few moods so we can tune your calm map.
        </Text>

        <View style={styles.chips}>
          {INTEREST_OPTIONS.map((option) => {
            const active = selected.includes(option);
            return (
              <Pressable
                key={option}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => toggle(option)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{option}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable
        style={styles.cta}
        onPress={() => {
          setInterests(selected);
          router.push('/onboarding/how-it-works');
        }}
      >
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    paddingHorizontal: 18,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Colors.surfaceContainer,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: Colors.obsidian,
    borderColor: Colors.obsidian,
  },
  chipText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.obsidian,
  },
  chipTextActive: {
    color: Colors.white,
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
