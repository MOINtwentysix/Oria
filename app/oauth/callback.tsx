import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useOria } from '@/lib/store';
import { exchangeCodeForUser } from '@/lib/oauth';
import { Colors, Fonts, Radii, Spacing } from '@/constants/theme';

export default function OAuthCallbackScreen() {
  const { code, state, error, error_description } = useLocalSearchParams<{
    code?: string;
    state?: string;
    error?: string;
    error_description?: string;
  }>();
  const { signInWithUser, hasOnboarded } = useOria();
  const [authError, setAuthError] = useState<string | null>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    if (error) {
      setAuthError(
        typeof error_description === 'string' && error_description.length > 0
          ? error_description
          : String(error)
      );
      return;
    }

    if (!code || typeof code !== 'string') {
      setAuthError('No authorization code returned from Oria Account.');
      return;
    }

    exchangeCodeForUser(code, typeof state === 'string' ? state : undefined)
      .then(({ user, accessToken }) => {
        signInWithUser(user, accessToken);
        router.replace((hasOnboarded ? '/(tabs)' : '/onboarding/interests') as any);
      })
      .catch((err: any) => {
        setAuthError(err?.message || 'Unable to complete sign-in. Please try again.');
      });
  }, [code, state, error, error_description, hasOnboarded, signInWithUser]);

  if (authError) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Sign-in failed</Text>
        <Text style={styles.errorText}>{authError}</Text>
        <Pressable style={styles.button} onPress={() => router.replace('/login')}>
          <Text style={styles.buttonText}>Back to sign in</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator color={Colors.obsidian} />
      <Text style={styles.label}>Signing you in…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxl,
    gap: 14,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 30,
    color: Colors.obsidian,
  },
  label: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.secondary,
  },
  errorText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.secondary,
    textAlign: 'center',
    maxWidth: 320,
    marginBottom: Spacing.sm,
  },
  button: {
    height: 48,
    paddingHorizontal: 28,
    borderRadius: Radii.pill,
    backgroundColor: Colors.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.white,
  },
});
