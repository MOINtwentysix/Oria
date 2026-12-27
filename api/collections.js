const { neon } = require('@neondatabase/serverless');

module.exports = async function handler(req, res) {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    return res.status(500).json({ error: 'Missing DATABASE_URL' });
  }

  const sql = neon(dbUrl);

  if (req.method === 'GET') {
    const userId = String(req.query.user_id || '');
    if (!userId) {
      return res.status(400).json({ error: 'Missing user_id.' });
    }

    try {
      const collections = await sql`
        SELECT c.id, c.user_id, c.title, c.category_label, c.is_public, c.created_at,
               COALESCE(ARRAY_AGG(cp.place_osm_id) FILTER (WHERE cp.place_osm_id IS NOT NULL), '{}') AS place_ids
        FROM collections c
        LEFT JOIN collection_places cp ON cp.collection_id = c.id
        WHERE c.user_id = ${userId}
        GROUP BY c.id
        ORDER BY c.created_at DESC
      `;
      return res.status(200).json({ collections });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Database error loading collections.' });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};

      if (body.action === 'toggle_place') {
        if (!body.collection_id || !body.place_osm_id) {
          return res.status(400).json({ error: 'Missing collection_id or place_osm_id.' });
        }

        // Ensure place exists before linking it to the collection
        if (body.place && body.place.osm_id) {
          const p = body.place;
          await sql`
            INSERT INTO places (osm_id, name, category, neighborhood, city, lat, lng, address, opening_hours, is_oria_recommended, like_count, updated_at)
            VALUES (
              ${p.osm_id}, ${p.name || 'Place'}, ${p.category || 'cafe'},
              ${p.neighborhood || ''}, ${p.city || ''},
              ${Number(p.lat || 0)}, ${Number(p.lng || 0)},
              ${p.address || null}, ${p.opening_hours || null},
              FALSE, 0, NOW()
            )
            ON CONFLICT (osm_id) DO NOTHING
          `;
        }

        const existing = await sql`
          SELECT 1 FROM collection_places
          WHERE collection_id = ${body.collection_id} AND place_osm_id = ${body.place_osm_id}
          LIMIT 1
        `;
        if (existing.length > 0) {
          await sql`
            DELETE FROM collection_places
            WHERE collection_id = ${body.collection_id} AND place_osm_id = ${body.place_osm_id}
          `;
          return res.status(200).json({ added: false });
        }
        await sql`
          INSERT INTO collection_places (collection_id, place_osm_id)
          VALUES (${body.collection_id}, ${body.place_osm_id})
          ON CONFLICT DO NOTHING
        `;
        return res.status(200).json({ added: true });
      }

      if (!body.user_id || !String(body.title || '').trim()) {
        return res.status(400).json({ error: 'Missing user_id or title.' });
      }

      // Ensure user exists in users table (prevents foreign key violation)
      const fallbackHandle = String(body.username || body.user_id).slice(0, 40);
      await sql`
        INSERT INTO users (id, username, display_name)
        VALUES (${body.user_id}, ${fallbackHandle}, ${body.display_name || fallbackHandle})
        ON CONFLICT (id) DO NOTHING
      `;

      const [created] = await sql`
        INSERT INTO collections (user_id, title, category_label, is_public)
        VALUES (${body.user_id}, ${String(body.title).trim()}, ${String(body.category_label || 'Curated').trim()}, ${body.is_public !== false})
        RETURNING id, user_id, title, category_label, is_public, created_at
      `;
      return res.status(201).json({ collection: { ...created, place_ids: [] } });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Database error saving collection.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
