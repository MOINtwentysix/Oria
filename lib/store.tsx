import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Collection, Place, PlaceCategory, UserProfile } from '@/lib/db/schema';
import { DEFAULT_CITY, SEED_COLLECTIONS, SEED_PLACES, SEED_USER } from '@/lib/seed';
import { fetchOverpassPlaces, type MapBounds } from '@/lib/overpass';

interface OriaContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  hasOnboarded: boolean;
  interests: string[];
  locationLabel: string;
  coords: { lat: number; lng: number };
  places: Place[];
  likedIds: Set<string>;
  visitedIds: Set<string>;
  collections: Collection[];
  isLoadingPlaces: boolean;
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
  signOut: () => void;
  toggleLike: (osmId: string) => void;
  toggleVisited: (osmId: string) => void;
  createCollection: (title: string, categoryLabel: string, isPublic?: boolean) => Collection;
  togglePlaceInCollection: (collectionId: string, osmId: string) => void;
  refreshPlacesForBounds: (bounds: MapBounds) => Promise<void>;
  getPlaceById: (osmId: string) => Place | undefined;
}

const OriaContext = createContext<OriaContextValue | null>(null);

const STORAGE_KEY = 'oria_state_v1';

export function OriaProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(SEED_USER);
  const [hasOnboarded, setHasOnboarded] = useState<boolean>(true);
  const [interests, setInterestsState] = useState<string[]>(['Coffee & Bakeries', 'Quiet Gardens']);
  const [locationLabel, setLocationLabel] = useState<string>(DEFAULT_CITY.label);
  const [coords, setCoords] = useState({ lat: DEFAULT_CITY.lat, lng: DEFAULT_CITY.lng });
  const [places, setPlaces] = useState<Place[]>(SEED_PLACES);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set(['node/100101', 'node/100103']));
  const [visitedIds, setVisitedIds] = useState<Set<string>>(
    new Set(['node/100101', 'node/100102', 'node/100103', 'node/100104', 'node/100106'])
  );
  const [collections, setCollections] = useState<Collection[]>(SEED_COLLECTIONS);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [mapAppearance, setMapAppearance] = useState<'warm' | 'minimal'>('warm');
  const [selectedCategory, setSelectedCategory] = useState<PlaceCategory | 'all'>('all');

  // Hydrate light preferences from AsyncStorage
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (typeof parsed.hasOnboarded === 'boolean') setHasOnboarded(parsed.hasOnboarded);
        if (Array.isArray(parsed.interests)) setInterestsState(parsed.interests);
        if (Array.isArray(parsed.likedIds)) setLikedIds(new Set(parsed.likedIds));
        if (Array.isArray(parsed.visitedIds)) setVisitedIds(new Set(parsed.visitedIds));
      })
      .catch(() => {});
  }, []);

  const persist = useCallback(
    (next: Partial<{ hasOnboarded: boolean; interests: string[]; likedIds: string[]; visitedIds: string[] }>) => {
      AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          hasOnboarded: next.hasOnboarded ?? hasOnboarded,
          interests: next.interests ?? interests,
          likedIds: next.likedIds ?? Array.from(likedIds),
          visitedIds: next.visitedIds ?? Array.from(visitedIds),
        })
      ).catch(() => {});
    },
    [hasOnboarded, interests, likedIds, visitedIds]
  );

  const setInterests = useCallback(
    (items: string[]) => {
      setInterestsState(items);
      persist({ interests: items });
    },
    [persist]
  );

  const setLocation = useCallback((label: string, lat: number, lng: number) => {
    setLocationLabel(label);
    setCoords({ lat, lng });
  }, []);

  const completeOnboarding = useCallback(() => {
    setHasOnboarded(true);
    persist({ hasOnboarded: true });
  }, [persist]);

  const signInWithEmail = useCallback((email: string) => {
    const clean = email.trim().toLowerCase();
    const handle = clean.split('@')[0] || 'guest';
    setUser({
      id: `usr_${handle}`,
      username: handle,
      display_name: handle.charAt(0).toUpperCase() + handle.slice(1),
      email: clean,
      bio: 'Collecting quiet mornings, natural wine bars, and sunlit corners.',
    });
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
  }, []);

  const toggleLike = useCallback(
    (osmId: string) => {
      setLikedIds((prev) => {
        const next = new Set(prev);
        const isLiking = !next.has(osmId);
        if (isLiking) next.add(osmId);
        else next.delete(osmId);

        setPlaces((current) =>
          current.map((p) =>
            p.osm_id === osmId ? { ...p, like_count: Math.max(0, p.like_count + (isLiking ? 1 : -1)) } : p
          )
        );
        persist({ likedIds: Array.from(next) });
        return next;
      });
    },
    [persist]
  );

  const toggleVisited = useCallback(
    (osmId: string) => {
      setVisitedIds((prev) => {
        const next = new Set(prev);
        if (next.has(osmId)) next.delete(osmId);
        else next.add(osmId);
        persist({ visitedIds: Array.from(next) });
        return next;
      });
    },
    [persist]
  );

  const createCollection = useCallback(
    (title: string, categoryLabel: string, isPublic = true): Collection => {
      const created: Collection = {
        id: `col_${Date.now()}`,
        user_id: user?.id ?? 'guest',
        title: title.trim(),
        category_label: categoryLabel.trim() || 'Curated',
        is_public: isPublic,
        place_ids: [],
        created_at: new Date().toISOString(),
      };
      setCollections((prev) => [created, ...prev]);
      return created;
    },
    [user]
  );

  const togglePlaceInCollection = useCallback((collectionId: string, osmId: string) => {
    setCollections((prev) =>
      prev.map((col) => {
        if (col.id !== collectionId) return col;
        const exists = col.place_ids.includes(osmId);
        return {
          ...col,
          place_ids: exists ? col.place_ids.filter((id) => id !== osmId) : [...col.place_ids, osmId],
        };
      })
    );
  }, []);

  const refreshPlacesForBounds = useCallback(
    async (bounds: MapBounds) => {
      setIsLoadingPlaces(true);
      try {
        const live = await fetchOverpassPlaces(bounds, locationLabel.split(',')[0]);
        if (live.length > 0) {
          setPlaces((prev) => {
            const byId = new Map(prev.map((p) => [p.osm_id, p]));
            for (const item of live) {
              if (!byId.has(item.osm_id)) byId.set(item.osm_id, item);
            }
            return Array.from(byId.values());
          });
        }
      } catch {
        // Silently keep cached/seed places when offline or rate-limited
      } finally {
        setIsLoadingPlaces(false);
      }
    },
    [locationLabel]
  );

  const getPlaceById = useCallback((osmId: string) => places.find((p) => p.osm_id === osmId), [places]);

  return (
    <OriaContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        hasOnboarded,
        interests,
        locationLabel,
        coords,
        places,
        likedIds,
        visitedIds,
        collections,
        isLoadingPlaces,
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
