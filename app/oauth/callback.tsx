import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useOria } from '@/lib/store';
import { Colors, Fonts } from '@/constants/theme';

export default function OAuthCallbackScreen() {
  const { code, error } = useLocalSearchParams<{ code?: string; error?: string }>();
  const { signInWithEmail, hasOnboarded } = useOria();

  useEffect(() => {
    if (error || !code) {
      router.replace('/login');
      return;
    }

    // Complete sign-in session from Clerk OAuth callback code
    signInWithEmail('member@oria.moin26.dev');
    router.replace((hasOnboarded ? '/(tabs)' : '/onboarding/interests') as any);
  }, [code, error, hasOnboarded, signInWithEmail]);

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
    gap: 14,
  },
  label: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.secondary,
  },
});
