import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Collection, Place, PlaceCategory, UserProfile } from '@/lib/db/schema';
import { DEFAULT_CITY } from '@/lib/seed';
import { fetchPlacesInBounds, type MapBounds } from '@/lib/overpass';

const API_BASE = Platform.OS === 'web' ? '' : 'https://oria-taupe.vercel.app';

interface OriaContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAuthLoaded: boolean;
  hasOnboarded: boolean;
  interests: string[];
  locationLabel: string;
  coords: { lat: number; lng: number };
  places: Place[];
  likedIds: Set<string>;
  visitedIds: Set<string>;
  collections: Collection[];
  isLoadingPlaces: boolean;
  placesError: string | null;
  notificationsEnabled: boolean;
  mapAppearance: 'warm' | 'minimal';
  selectedCategory: PlaceCategory | 'all';
  setSelectedCategory: (cat: PlaceCategory | 'all') => void;
  setInterests: (items: string[]) => void;
  setLocation: (label: string, lat: number, lng: number) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setMapAppearance: (mode: 'warm' | 'minimal') => void;
  completeOnboarding: () => void;
  signInWithEmail: (email: string) => void;
  signInWithUser: (profile: UserProfile, accessToken?: string) => void;
  signOut: () => void;
  toggleLike: (osmId: string) => void;
  toggleVisited: (osmId: string) => void;
  createCollection: (title: string, categoryLabel: string, isPublic?: boolean) => Collection;
  togglePlaceInCollection: (collectionId: string, osmId: string) => void;
  refreshPlacesForBounds: (bounds: MapBounds) => void;
  getPlaceById: (osmId: string) => Place | undefined;
}

const OriaContext = createContext<OriaContextValue | null>(null);
const SESSION_STORAGE_KEY = 'oria_auth_session_v1';

export function OriaProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthLoaded, setIsAuthLoaded] = useState<boolean>(false);
  const [hasOnboarded, setHasOnboarded] = useState<boolean>(false);
  const [interests, setInterestsState] = useState<string[]>([]);
  const [locationLabel, setLocationLabel] = useState<string>(DEFAULT_CITY.label);
  const [coords, setCoords] = useState({ lat: DEFAULT_CITY.lat, lng: DEFAULT_CITY.lng });
  const [places, setPlaces] = useState<Place[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [visitedIds, setVisitedIds] = useState<Set<string>>(new Set());
  const [collections, setCollections] = useState<Collection[]>([]);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [mapAppearance, setMapAppearance] = useState<'warm' | 'minimal'>('warm');
  const [selectedCategory, setSelectedCategory] = useState<PlaceCategory | 'all'>('all');

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadCollections = useCallback(async (userId: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/collections?user_id=${encodeURIComponent(userId)}`);
      if (!res.ok) return;
      const data = (await res.json()) as { collections?: Collection[] };
      if (Array.isArray(data.collections)) {
        setCollections(data.collections);
      }
    } catch {
      // Surface cleanly when API unavailable
    }
  }, []);

  const setInterests = useCallback((items: string[]) => {
    setInterestsState(items);
  }, []);

  const setLocation = useCallback((label: string, lat: number, lng: number) => {
    setLocationLabel(label);
    setCoords({ lat, lng });
  }, []);

  const completeOnboarding = useCallback(() => {
    setHasOnboarded(true);
  }, []);

  const signInWithUser = useCallback(
    (profile: UserProfile, accessToken?: string) => {
      setUser(profile);
      AsyncStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ user: profile, accessToken: accessToken ?? null })
      ).catch(() => {});
      loadCollections(profile.id);
    },
    [loadCollections]
  );

  useEffect(() => {
    AsyncStorage.getItem(SESSION_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as { user?: UserProfile };
        if (parsed?.user?.id) {
          setUser(parsed.user);
          loadCollections(parsed.user.id);
        }
      })
      .catch(() => {})
      .finally(() => {
        setIsAuthLoaded(true);
      });
  }, [loadCollections]);

  const signInWithEmail = useCallback(
    (email: string) => {
      const clean = email.trim().toLowerCase();
      const handle = clean.split('@')[0] || 'member';
      const nextUser: UserProfile = {
        id: `usr_${handle}`,
        username: handle,
        display_name: handle.charAt(0).toUpperCase() + handle.slice(1),
        email: clean,
        bio: '',
      };
      signInWithUser(nextUser);
    },
    [signInWithUser]
  );

  const signOut = useCallback(() => {
    setUser(null);
    setCollections([]);
    setLikedIds(new Set());
    setVisitedIds(new Set());
    AsyncStorage.removeItem(SESSION_STORAGE_KEY).catch(() => {});
  }, []);

  const toggleLike = useCallback(
    (osmId: string) => {
      // Optimistic UI update
      setLikedIds((prev) => {
        const next = new Set(prev);
        const isLiking = !next.has(osmId);
        if (isLiking) next.add(osmId);
        else next.delete(osmId);

        setPlaces((current) =>
          current.map((p) =>
            p.osm_id === osmId
              ? { ...p, like_count: Math.max(0, p.like_count + (isLiking ? 1 : -1)) }
              : p
          )
        );
        return next;
      });

      if (!user) return;
      const placeObj = places.find((p) => p.osm_id === osmId);
      fetch(`${API_BASE}/api/places/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          place_osm_id: osmId,
          user_id: user.id,
          user: { username: user.username, display_name: user.display_name },
          place: placeObj,
        }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { liked: boolean; like_count: number } | null) => {
          if (!data) return;
          setPlaces((current) =>
            current.map((p) =>
              p.osm_id === osmId ? { ...p, like_count: data.like_count } : p
            )
          );
          setLikedIds((prev) => {
            const next = new Set(prev);
            if (data.liked) next.add(osmId);
            else next.delete(osmId);
            return next;
          });
        })
        .catch(() => {});
    },
    [user, places]
  );

  const toggleVisited = useCallback((osmId: string) => {
    setVisitedIds((prev) => {
      const next = new Set(prev);
      if (next.has(osmId)) next.delete(osmId);
      else next.add(osmId);
      return next;
    });
  }, []);

  const createCollection = useCallback(
    (title: string, categoryLabel: string, isPublic = true): Collection => {
      const temp: Collection = {
        id: `col_${Date.now()}`,
        user_id: user?.id ?? '',
        title: title.trim(),
        category_label: categoryLabel.trim() || 'Curated',
        is_public: isPublic,
        place_ids: [],
        created_at: new Date().toISOString(),
      };
      setCollections((prev) => [temp, ...prev]);

      if (user) {
        fetch(`${API_BASE}/api/collections`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create',
            user_id: user.id,
            username: user.username,
            display_name: user.display_name,
            title: temp.title,
            category_label: temp.category_label,
            is_public: isPublic,
          }),
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data: { collection?: Collection } | null) => {
            if (!data?.collection) return;
            setCollections((prev) =>
              prev.map((c) => (c.id === temp.id ? data.collection! : c))
            );
          })
          .catch(() => {});
      }

      return temp;
    },
    [user]
  );

  const togglePlaceInCollection = useCallback(
    (collectionId: string, osmId: string) => {
      setCollections((prev) =>
        prev.map((col) => {
          if (col.id !== collectionId) return col;
          const exists = col.place_ids.includes(osmId);
          return {
            ...col,
            place_ids: exists
              ? col.place_ids.filter((id) => id !== osmId)
              : [...col.place_ids, osmId],
          };
        })
      );

      const placeObj = places.find((p) => p.osm_id === osmId);
      fetch(`${API_BASE}/api/collections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle_place',
          collection_id: collectionId,
          place_osm_id: osmId,
          place: placeObj,
        }),
      }).catch(() => {});
    },
    [places]
  );

  const executeFetchForBounds = useCallback(
    async (bounds: MapBounds) => {
      setIsLoadingPlaces(true);
      setPlacesError(null);
      const city = locationLabel.split(',')[0]?.trim() ?? '';

      try {
        // 1. Try Neon Postgres cache + Overpass API route first
        const params = new URLSearchParams({
          minLat: String(bounds.south),
          minLng: String(bounds.west),
          maxLat: String(bounds.north),
          maxLng: String(bounds.east),
          city,
        });
        const res = await fetch(`${API_BASE}/api/places?${params.toString()}`);

        let fetched: Place[] = [];
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = (await res.json()) as { places?: Place[]; source?: string };
          fetched = data.places ?? [];
          // If Neon returned empty, fetch live from Overpass in browser and save to Neon
          if (fetched.length === 0) {
            const live = await fetchPlacesInBounds(bounds, city);
            if (live.length > 0) {
              fetched = live;
              fetch(`${API_BASE}/api/places`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ places: live }),
              }).catch(() => {});
            }
          }
        } else {
          // Direct live Overpass fallback when /api/places is unavailable
          fetched = await fetchPlacesInBounds(bounds, city);
        }

        if (fetched.length > 0) {
          setPlaces((prev) => {
            const byId = new Map(prev.map((p) => [p.osm_id, p]));
            for (const item of fetched) {
              byId.set(item.osm_id, item);
            }
            return Array.from(byId.values());
          });
        }
      } catch (err: any) {
        setPlacesError(err?.message || 'Unable to load nearby places right now.');
      } finally {
        setIsLoadingPlaces(false);
      }
    },
    [locationLabel]
  );

  // Debounced (~700ms) live fetch triggered by map pan/zoom
  const refreshPlacesForBounds = useCallback(
    (bounds: MapBounds) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        executeFetchForBounds(bounds);
      }, 700);
    },
    [executeFetchForBounds]
  );

  const getPlaceById = useCallback(
    (osmId: string) => places.find((p) => p.osm_id === osmId),
    [places]
  );

  return (
    <OriaContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAuthLoaded,
        hasOnboarded,
        interests,
        locationLabel,
        coords,
        places,
        likedIds,
        visitedIds,
        collections,
        isLoadingPlaces,
        placesError,
        notificationsEnabled,
        mapAppearance,
        selectedCategory,
        setSelectedCategory,
        setInterests,
        setLocation,
        setNotificationsEnabled,
        setMapAppearance,
        completeOnboarding,
        signInWithEmail,
        signInWithUser,
        signOut,
        toggleLike,
        toggleVisited,
        createCollection,
        togglePlaceInCollection,
        refreshPlacesForBounds,
        getPlaceById,
      }}
    >
      {children}
    </OriaContext.Provider>
  );
}

export function useOria() {
  const ctx = useContext(OriaContext);
  if (!ctx) throw new Error('useOria must be used within OriaProvider');
  return ctx;
}
