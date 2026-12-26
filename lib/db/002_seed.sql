-- Oria Seed Data (Bremen, DE)
-- Migration: 002_seed.sql

INSERT INTO users (id, username, display_name, bio)
VALUES (
  'usr_oria_demo',
  'eymen',
  'Eymen',
  'Collecting quiet mornings, natural wine bars, and sunlit corners.'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO places (osm_id, name, category, neighborhood, city, lat, lng, address, opening_hours, is_oria_recommended, like_count)
VALUES
  ('node/100101', 'Kaffeemühle am Wall', 'cafe', 'Altstadt', 'Bremen', 53.0798, 8.8045, 'Am Wall 142, 28195 Bremen', 'Mo-Fr 08:00-18:00; Sa 09:00-17:00', TRUE, 84),
  ('node/100102', 'Weinbar Viertel', 'wine', 'Ostertor', 'Bremen', 53.0742, 8.8195, 'Ostertorsteinweg 68, 28203 Bremen', 'Tu-Sa 17:30-23:30', FALSE, 24),
  ('node/100103', 'Bäckerei Schnoor', 'bakery', 'Schnoor', 'Bremen', 53.0729, 8.8091, 'Schnoor 19, 28195 Bremen', 'Mo-Su 07:30-16:00', TRUE, 42),
  ('node/100104', 'Kunsthalle Garden', 'garden', 'Am Wall', 'Bremen', 53.0731, 8.8138, 'Am Wall 207, 28195 Bremen', 'Tu-Su 10:00-18:00', FALSE, 7),
  ('node/100105', 'Atelier Weser', 'gallery', 'Schlachte', 'Bremen', 53.0764, 8.8002, 'Schlachte 24, 28195 Bremen', 'We-Su 11:00-19:00', FALSE, 0),
  ('node/100106', 'Röstwerk Neustadt', 'cafe', 'Neustadt', 'Bremen', 53.0706, 8.7985, 'Lahnstraße 41, 28199 Bremen', 'Mo-Sa 08:30-17:30', FALSE, 15),
  ('node/100107', 'Osterdeich Sunset', 'view', 'Osterdeich', 'Bremen', 53.0715, 8.8235, 'Osterdeich Promenade, Bremen', NULL, FALSE, 3),
  ('node/100108', 'Bistro Tucholsky', 'food', 'Steintor', 'Bremen', 53.0758, 8.8258, 'Vor dem Steintor 32, 28203 Bremen', 'Tu-Su 12:00-22:30', FALSE, 58)
ON CONFLICT (osm_id) DO NOTHING;

INSERT INTO place_likes (place_osm_id, user_id)
VALUES
  ('node/100101', 'usr_oria_demo'),
  ('node/100103', 'usr_oria_demo')
ON CONFLICT DO NOTHING;

INSERT INTO visits (user_id, place_osm_id)
VALUES
  ('usr_oria_demo', 'node/100101'),
  ('usr_oria_demo', 'node/100102'),
  ('usr_oria_demo', 'node/100103'),
  ('usr_oria_demo', 'node/100104'),
  ('usr_oria_demo', 'node/100106')
ON CONFLICT DO NOTHING;
