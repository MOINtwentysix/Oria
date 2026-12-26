import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import type { UserProfile } from '@/lib/db/schema';

export const OAUTH_AUTHORIZE_URL =
  process.env.EXPO_PUBLIC_CLERK_OAUTH_AUTHORIZE_URL ||
  'https://clerk.oria.moin26.dev/oauth/authorize';
export const OAUTH_TOKEN_URL =
  process.env.EXPO_PUBLIC_CLERK_OAUTH_TOKEN_URL ||
  'https://clerk.oria.moin26.dev/oauth/token';
export const OAUTH_USERINFO_URL =
  process.env.EXPO_PUBLIC_CLERK_OAUTH_USERINFO_URL ||
  'https://clerk.oria.moin26.dev/oauth/userinfo';
export const OAUTH_CLIENT_ID =
  process.env.EXPO_PUBLIC_CLERK_OAUTH_CLIENT_ID || 'WE2vyrZ2VppILV6r';
export const OAUTH_SCOPE = 'profile email';

const PKCE_STORAGE_KEY = 'oria_oauth_pkce_v1';

interface StoredPkce {
  codeVerifier: string;
  state: string;
  redirectUri: string;
}

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function bytesToBase64Url(bytes: Uint8Array): string {
  let result = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b1 = bytes[i];
    const b2 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b3 = i + 2 < bytes.length ? bytes[i + 2] : 0;

    result += BASE64_CHARS[b1 >> 2];
    result += BASE64_CHARS[((b1 & 0x03) << 4) | (b2 >> 4)];
    if (i + 1 < bytes.length) {
      result += BASE64_CHARS[((b2 & 0x0f) << 2) | (b3 >> 6)];
    }
    if (i + 2 < bytes.length) {
      result += BASE64_CHARS[b3 & 0x3f];
    }
  }
  return result;
}

function base64ToBase64Url(base64: string): string {
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function savePkceState(payload: StoredPkce): Promise<void> {
  const raw = JSON.stringify(payload);
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.sessionStorage) {
    window.sessionStorage.setItem(PKCE_STORAGE_KEY, raw);
    return;
  }
  await AsyncStorage.setItem(PKCE_STORAGE_KEY, raw);
}

async function loadAndClearPkceState(): Promise<StoredPkce | null> {
  let raw: string | null = null;
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.sessionStorage) {
    raw = window.sessionStorage.getItem(PKCE_STORAGE_KEY);
    window.sessionStorage.removeItem(PKCE_STORAGE_KEY);
  } else {
    raw = await AsyncStorage.getItem(PKCE_STORAGE_KEY);
    await AsyncStorage.removeItem(PKCE_STORAGE_KEY);
  }
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredPkce;
  } catch {
    return null;
  }
}

export function getOAuthRedirectUri(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return `${window.location.origin}/oauth/callback`;
  }
  return 'oria://oauth/callback';
}

export async function buildOAuthAuthorizeUrl(): Promise<{
  authUrl: string;
  redirectUri: string;
}> {
  const verifierBytes = await Crypto.getRandomBytesAsync(32);
  const stateBytes = await Crypto.getRandomBytesAsync(16);
  const codeVerifier = bytesToBase64Url(verifierBytes);
  const state = bytesToBase64Url(stateBytes);

  const digestBase64 = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    codeVerifier,
    { encoding: Crypto.CryptoEncoding.BASE64 }
  );
  const codeChallenge = base64ToBase64Url(digestBase64);
  const redirectUri = getOAuthRedirectUri();

  await savePkceState({ codeVerifier, state, redirectUri });

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: OAUTH_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: OAUTH_SCOPE,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    state,
  });

  return {
    authUrl: `${OAUTH_AUTHORIZE_URL}?${params.toString()}`,
    redirectUri,
  };
}

interface ClerkTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface ClerkUserInfo {
  sub?: string;
  user_id?: string;
  email?: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  preferred_username?: string;
  picture?: string;
}

export async function exchangeCodeForUser(
  code: string,
  returnedState?: string
): Promise<{ user: UserProfile; accessToken: string }> {
  const stored = await loadAndClearPkceState();
  if (!stored) {
    throw new Error('Sign-in session expired. Please try again.');
  }

  if (returnedState && stored.state && returnedState !== stored.state) {
    throw new Error('Security check failed (state mismatch). Please try again.');
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: OAUTH_CLIENT_ID,
    code,
    redirect_uri: stored.redirectUri,
    code_verifier: stored.codeVerifier,
  });

  const tokenRes = await fetch(OAUTH_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  const tokenData = (await tokenRes.json().catch(() => ({}))) as ClerkTokenResponse;
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(
      tokenData.error_description || tokenData.error || 'Could not exchange authorization code.'
    );
  }

  const userRes = await fetch(OAUTH_USERINFO_URL, {
    method: 'GET',
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  if (!userRes.ok) {
    throw new Error('Signed in, but could not load your Oria profile.');
  }

  const info = (await userRes.json()) as ClerkUserInfo;
  const email = (info.email || '').trim().toLowerCase();
  const fallbackHandle = email ? email.split('@')[0] : 'member';
  const username = (info.preferred_username || fallbackHandle).trim();
  const displayName =
    info.name ||
    [info.given_name, info.family_name].filter(Boolean).join(' ') ||
    username.charAt(0).toUpperCase() + username.slice(1);
  const id = info.sub || info.user_id || '';

  if (!id) {
    throw new Error('Account identifier missing from Oria profile response.');
  }

  return {
    accessToken: tokenData.access_token,
    user: {
      id,
      username,
      display_name: displayName,
      email,
      bio: '',
      avatar_url: info.picture,
    },
  };
}
