import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { buildOAuthAuthorizeUrl } from '@/lib/oauth';
import { Colors, Fonts, Radii, Spacing } from '@/constants/theme';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [error, setError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const handleOAuthLogin = async () => {
    if (isStarting) return;
    setError(null);
    setIsStarting(true);

    try {
      const { authUrl, redirectUri } = await buildOAuthAuthorizeUrl();

      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.location.href = authUrl;
        return;
      }

      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
      if (result.type === 'success' && result.url) {
        const returned = new URL(result.url);
        const code = returned.searchParams.get('code');
        const state = returned.searchParams.get('state') ?? undefined;
        const oauthError = returned.searchParams.get('error');
        const errorDescription = returned.searchParams.get('error_description') ?? undefined;

        if (oauthError) {
          setError(errorDescription || oauthError);
          setIsStarting(false);
          return;
        }
        if (code) {
          router.replace({ pathname: '/oauth/callback', params: { code, state } } as any);
          return;
        }
      }
      setIsStarting(false);
    } catch (err: any) {
      setError(err?.message || 'Unable to start Oria Account sign-in.');
      setIsStarting(false);
    }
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
          One account for your saved places, lists, and visits.
        </Text>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>

      <View style={styles.footer}>
        <Pressable
          style={[styles.cta, isStarting && styles.ctaDisabled]}
          onPress={handleOAuthLogin}
          disabled={isStarting}
        >
          {isStarting ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.ctaText}>Continue with Oria Account</Text>
          )}
        </Pressable>
        <Text style={styles.legalNote}>
          By continuing, you agree to our{' '}
          <Text style={styles.legalLink} onPress={() => router.push('/terms' as any)}>
            Terms of Service
          </Text>{' '}
          and{' '}
          <Text style={styles.legalLink} onPress={() => router.push('/privacy' as any)}>
            Privacy Policy
          </Text>
          .
        </Text>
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
  errorText: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.obsidian,
    marginTop: 8,
    textAlign: 'center',
    maxWidth: 300,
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
  ctaDisabled: {
    opacity: 0.7,
  },
  ctaText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 15,
    color: Colors.white,
  },
  legalNote: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.secondary,
    textAlign: 'center',
  },
  legalLink: {
    textDecorationLine: 'underline',
    color: Colors.obsidian,
  },
});
