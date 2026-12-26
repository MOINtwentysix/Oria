import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { Colors, Fonts, Radii, Spacing } from '@/constants/theme';

const OAUTH_AUTHORIZE_URL =
  process.env.EXPO_PUBLIC_CLERK_OAUTH_AUTHORIZE_URL ||
  'https://clerk.oria.moin26.dev/oauth/authorize';
const OAUTH_CLIENT_ID =
  process.env.EXPO_PUBLIC_CLERK_OAUTH_CLIENT_ID || 'WE2vyrZ2VpplLV6r';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [error, setError] = useState<string | null>(null);

  const handleOAuthLogin = async () => {
    setError(null);
    const redirectUri =
      Platform.OS === 'web' && typeof window !== 'undefined'
        ? `${window.location.origin}/oauth/callback`
        : 'oria://oauth/callback';

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: OAUTH_CLIENT_ID,
      redirect_uri: redirectUri,
      scope: 'openid profile email',
    });

    const authUrl = `${OAUTH_AUTHORIZE_URL}?${params.toString()}`;

    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.location.href = authUrl;
        return;
      }

      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
      if (result.type === 'success' && result.url) {
        const returned = new URL(result.url);
        const code = returned.searchParams.get('code');
        if (code) {
          router.replace({ pathname: '/oauth/callback', params: { code } } as any);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to start Oria Account sign-in.');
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
          One calm account for your saved places, lists, and visits.
        </Text>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>

      <View style={styles.footer}>
        <Pressable style={styles.cta} onPress={handleOAuthLogin}>
          <Text style={styles.ctaText}>Continue with Oria Account</Text>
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
    color: Colors.obsidian,
    marginTop: 8,
    textAlign: 'center',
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
});
