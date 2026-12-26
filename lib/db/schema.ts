// Neon Postgres (Serverless) schema definition for Oria
// Designed for Drizzle ORM / raw pg migrations.

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  header_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS places (
  osm_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  neighborhood TEXT,
  city TEXT,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  address TEXT,
  opening_hours TEXT,
  is_oria_recommended BOOLEAN NOT NULL DEFAULT FALSE,
  like_count INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS place_likes (
  place_osm_id TEXT NOT NULL REFERENCES places(osm_id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (place_osm_id, user_id)
);

CREATE TABLE IF NOT EXISTS collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category_label TEXT,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS collection_places (
  collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  place_osm_id TEXT NOT NULL REFERENCES places(osm_id) ON DELETE CASCADE,
  note TEXT,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (collection_id, place_osm_id)
);

CREATE TABLE IF NOT EXISTS visits (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  place_osm_id TEXT NOT NULL REFERENCES places(osm_id) ON DELETE CASCADE,
  visited_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, place_osm_id)
);

CREATE INDEX IF NOT EXISTS idx_places_bounds ON places (lat, lng);
CREATE INDEX IF NOT EXISTS idx_places_likes ON places (like_count DESC);
`;

export type PlaceCategory =
  | 'cafe'
  | 'bakery'
  | 'wine'
  | 'food'
  | 'gallery'
  | 'garden'
  | 'view';

export interface Place {
  osm_id: string;
  name: string;
  category: PlaceCategory;
  neighborhood: string;
  city: string;
  lat: number;
  lng: number;
  address?: string;
  opening_hours?: string;
  website?: string;
  is_oria_recommended: boolean;
  like_count: number;
  updated_at?: string;
}

export interface Collection {
  id: string;
  user_id: string;
  title: string;
  category_label: string;
  is_public: boolean;
  place_ids: string[];
  created_at: string;
}

export interface UserProfile {
  id: string;
  username: string;
  display_name: string;
  email: string;
  bio: string;
  avatar_url?: string;
  header_url?: string;
}
