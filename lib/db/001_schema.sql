-- Oria Database Schema (Neon Postgres)
-- Migration: 001_schema.sql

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
