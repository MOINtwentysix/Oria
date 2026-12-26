import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Mail } from 'lucide-react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { useOria } from '@/lib/store';
import { Colors, Fonts, Radii, Spacing } from '@/constants/theme';

const CLERK_HOSTED_SIGN_IN_URL = process.env.EXPO_PUBLIC_CLERK_SIGN_IN_URL;

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { signInWithEmail, hasOnboarded } = useOria();
  const [sheetVisible, setSheetVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleContinue = async () => {
    if (CLERK_HOSTED_SIGN_IN_URL) {
      const targetPath = hasOnboarded ? '/(tabs)' : '/onboarding/interests';
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const redirectUrl = encodeURIComponent(`${window.location.origin}${targetPath}`);
        window.location.href = `${CLERK_HOSTED_SIGN_IN_URL}?redirect_url=${redirectUrl}`;
        return;
      }
      const result = await WebBrowser.openAuthSessionAsync(
        CLERK_HOSTED_SIGN_IN_URL,
        `oria://${targetPath.replace(/^\//, '')}`
      );
      if (result.type === 'success') {
        router.replace(targetPath as any);
      }
      return;
    }

    // Safe dev fallback when EXPO_PUBLIC_CLERK_SIGN_IN_URL is not configured
    setSent(false);
    setSheetVisible(true);
  };

  const handleSendLink = () => {
    if (!email.trim()) return;
    setSent(true);
    signInWithEmail(email);
  };

  return (
    <LinearGradient
      colors={[Colors.sunriseStart, Colors.sunriseMid, Colors.background]}
      locations={[0, 0.36, 0.82]}
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, 20), paddingBottom: Math.max(insets.bottom, 24) + 12 },
      ]}
    >
      <Pressable style={styles.backBtn} onPress={() => router.back()} accessibilityLabel="Go back">
        <ArrowLeft size={20} color={Colors.obsidian} strokeWidth={1.5} />
      </Pressable>

      <View style={styles.center}>
        <Text style={styles.headline}>Sign in to Oria</Text>
        <Text style={styles.subtitle}>
          One calm account for your saved places, lists, and visits.
        </Text>
      </View>

      <View style={styles.footer}>
        <Pressable style={styles.cta} onPress={handleContinue}>
          <Text style={styles.ctaText}>Continue with Oria Account</Text>
        </Pressable>
      </View>

      <BottomSheet visible={sheetVisible} onClose={() => setSheetVisible(false)}>
        <View style={styles.sheetIcon}>
          <Mail size={22} color={Colors.obsidian} strokeWidth={1.5} />
        </View>

        {!sent ? (
          <>
            <Text style={styles.sheetTitle}>Sign in with email</Text>
            <Text style={styles.sheetSubtitle}>
              We’ll send a quiet one-time link to your inbox. No password needed.
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@domain.com"
              placeholderTextColor={Colors.tertiary}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
            <Pressable
              style={[styles.cta, !email.trim() && { opacity: 0.45 }]}
              disabled={!email.trim()}
              onPress={handleSendLink}
            >
              <Text style={styles.ctaText}>Send sign-in link</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.sheetTitle}>Check your email</Text>
            <Text style={styles.sheetSubtitle}>
              We sent a magic link to {email.trim()}. Tap continue to proceed with onboarding.
            </Text>
            <Pressable
              style={styles.cta}
              onPress={() => {
                setSheetVisible(false);
                router.push('/onboarding/interests');
              }}
            >
              <Text style={styles.ctaText}>Continue</Text>
            </Pressable>
          </>
        )}
      </BottomSheet>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xxl,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.68)',
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    gap: 10,
  },
  headline: {
    fontFamily: Fonts.serif,
    fontSize: 42,
    color: Colors.obsidian,
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.secondary,
    textAlign: 'center',
    maxWidth: 270,
  },
  footer: {
    gap: 12,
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
  sheetIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  sheetTitle: {
    fontFamily: Fonts.serif,
    fontSize: 28,
    color: Colors.obsidian,
    marginBottom: 6,
  },
  sheetSubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.secondary,
    marginBottom: Spacing.xl,
  },
  input: {
    height: 50,
    borderRadius: Radii.md,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    fontFamily: Fonts.sans,
    fontSize: 15,
    color: Colors.obsidian,
    marginBottom: Spacing.lg,
  },
});
