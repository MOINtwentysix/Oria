const { neon } = require('@neondatabase/serverless');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    return res.status(500).json({ error: 'Missing DATABASE_URL' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { place_osm_id, user_id, place, user } = body;

    if (!place_osm_id || !user_id) {
      return res.status(400).json({ error: 'Missing place_osm_id or user_id.' });
    }

    const sql = neon(dbUrl);

    // Ensure user exists in users table (prevents foreign key violation)
    const fallbackHandle = String(user?.username || user_id).slice(0, 40);
    await sql`
      INSERT INTO users (id, username, display_name)
      VALUES (${user_id}, ${fallbackHandle}, ${user?.display_name || fallbackHandle})
      ON CONFLICT (id) DO NOTHING
    `;

    // Ensure place exists in places table (prevents foreign key violation)
    if (place && place.osm_id) {
      await sql`
        INSERT INTO places (osm_id, name, category, neighborhood, city, lat, lng, address, opening_hours, is_oria_recommended, like_count, updated_at)
        VALUES (
          ${place.osm_id}, ${place.name || 'Place'}, ${place.category || 'cafe'},
          ${place.neighborhood || ''}, ${place.city || ''},
          ${Number(place.lat || 0)}, ${Number(place.lng || 0)},
          ${place.address || null}, ${place.opening_hours || null},
          FALSE, 0, NOW()
        )
        ON CONFLICT (osm_id) DO NOTHING
      `;
    }

    const existing = await sql`
      SELECT 1 FROM place_likes
      WHERE place_osm_id = ${place_osm_id} AND user_id = ${user_id}
      LIMIT 1
    `;

    if (existing.length > 0) {
      await sql`
        DELETE FROM place_likes
        WHERE place_osm_id = ${place_osm_id} AND user_id = ${user_id}
      `;
      const [updated] = await sql`
        UPDATE places
        SET like_count = GREATEST(0, like_count - 1), updated_at = NOW()
        WHERE osm_id = ${place_osm_id}
        RETURNING like_count
      `;
      return res.status(200).json({ liked: false, like_count: updated ? updated.like_count : 0 });
    } else {
      await sql`
        INSERT INTO place_likes (place_osm_id, user_id)
        VALUES (${place_osm_id}, ${user_id})
        ON CONFLICT DO NOTHING
      `;
      const [updated] = await sql`
        UPDATE places
        SET like_count = like_count + 1, updated_at = NOW()
        WHERE osm_id = ${place_osm_id}
        RETURNING like_count
      `;
      return res.status(200).json({ liked: true, like_count: updated ? updated.like_count : 1 });
    }
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Database error toggling like.' });
  }
};
