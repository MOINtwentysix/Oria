const { neon } = require('@neondatabase/serverless');

const OVERPASS_MIRRORS = [
  'https://overpass.kumi.systems/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

function mapTagsToCategory(tags) {
  if (tags.amenity === 'cafe' || tags.shop === 'coffee') return 'cafe';
  if (tags.shop === 'bakery' || tags.amenity === 'bakery') return 'bakery';
  if (tags.amenity === 'bar' || tags.amenity === 'wine_bar' || tags.shop === 'wine') return 'wine';
  if (tags.amenity === 'restaurant' || tags.amenity === 'bistro') return 'food';
  if (tags.tourism === 'gallery' || tags.tourism === 'museum' || tags.amenity === 'arts_centre') return 'gallery';
  if (tags.leisure === 'park' || tags.leisure === 'garden') return 'garden';
  if (tags.tourism === 'viewpoint') return 'view';
  return 'cafe';
}

function formatAddress(tags) {
  const street = tags['addr:street'];
  const number = tags['addr:housenumber'];
  const city = tags['addr:city'];
  if (!street) return null;
  return [number ? `${street} ${number}` : street, city].filter(Boolean).join(', ');
}

async function fetchOverpass(minLat, minLng, maxLat, maxLng, city) {
  const bbox = `${minLat.toFixed(4)},${minLng.toFixed(4)},${maxLat.toFixed(4)},${maxLng.toFixed(4)}`;
  const query = `[out:json][timeout:10];(node["amenity"~"cafe|bar|restaurant"]["name"](${bbox});node["shop"="bakery"]["name"](${bbox});node["tourism"~"gallery|museum|viewpoint"]["name"](${bbox});node["leisure"~"park|garden"]["name"](${bbox}););out body 45;`;

  let lastErr;
  for (const endpoint of OVERPASS_MIRRORS) {
    try {
      const res = await fetch(`${endpoint}?data=${encodeURIComponent(query)}`);
      if (!res.ok) {
        lastErr = new Error(`Overpass ${res.status}`);
        continue;
      }
      const data = await res.json();
      return (data.elements || [])
        .filter((el) => el.tags && el.tags.name && el.lat && el.lon)
        .slice(0, 45)
        .map((el) => {
          const tags = el.tags;
          return {
            osm_id: `${el.type}/${el.id}`,
            name: tags.name,
            category: mapTagsToCategory(tags),
            neighborhood: tags['addr:suburb'] || tags['addr:quarter'] || tags['addr:district'] || city || '',
            city: tags['addr:city'] || city || '',
            lat: el.lat,
            lng: el.lon,
            address: formatAddress(tags),
            opening_hours: tags.opening_hours || null,
          };
        });
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Overpass busy');
}

module.exports = async function handler(req, res) {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    return res.status(500).json({ error: 'Missing DATABASE_URL' });
  }

  // POST: Cache places fetched by the client browser directly into Neon Postgres
  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const items = Array.isArray(body.places) ? body.places.slice(0, 45) : [];
      if (items.length === 0) {
        return res.status(200).json({ saved: 0 });
      }
      const sql = neon(dbUrl);
      for (const p of items) {
        if (!p || !p.osm_id || !p.name) continue;
        await sql`
          INSERT INTO places (
            osm_id, name, category, neighborhood, city, lat, lng,
            address, opening_hours, is_oria_recommended, like_count, updated_at
          )
          VALUES (
            ${p.osm_id}, ${p.name}, ${p.category || 'cafe'},
            ${p.neighborhood || ''}, ${p.city || ''},
            ${Number(p.lat || 0)}, ${Number(p.lng || 0)},
            ${p.address || null}, ${p.opening_hours || null},
            FALSE, 0, NOW()
          )
          ON CONFLICT (osm_id) DO NOTHING
        `;
      }
      return res.status(200).json({ saved: items.length });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Database error saving places.' });
    }
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const minLat = Number(req.query.minLat);
  const minLng = Number(req.query.minLng);
  const maxLat = Number(req.query.maxLat);
  const maxLng = Number(req.query.maxLng);
  const city = String(req.query.city || '');

  if ([minLat, minLng, maxLat, maxLng].some((v) => Number.isNaN(v))) {
    return res.status(400).json({ error: 'Invalid bounding box parameters.' });
  }

  try {
    const sql = neon(dbUrl);
    const cached = await sql`
      SELECT osm_id, name, category, neighborhood, city, lat, lng,
             address, opening_hours, is_oria_recommended, like_count, updated_at
      FROM places
      WHERE lat BETWEEN ${minLat} AND ${maxLat}
        AND lng BETWEEN ${minLng} AND ${maxLng}
      ORDER BY like_count DESC
      LIMIT 100
    `;

    if (cached.length >= 5) {
      return res.status(200).json({ places: cached, source: 'neon' });
    }

    try {
      const live = await fetchOverpass(minLat, minLng, maxLat, maxLng, city);
      for (const p of live) {
        await sql`
          INSERT INTO places (
            osm_id, name, category, neighborhood, city, lat, lng,
            address, opening_hours, is_oria_recommended, like_count, updated_at
          )
          VALUES (
            ${p.osm_id}, ${p.name}, ${p.category}, ${p.neighborhood}, ${p.city},
            ${p.lat}, ${p.lng}, ${p.address}, ${p.opening_hours},
            FALSE, 0, NOW()
          )
          ON CONFLICT (osm_id) DO UPDATE SET
            name = EXCLUDED.name,
            category = EXCLUDED.category,
            neighborhood = COALESCE(EXCLUDED.neighborhood, places.neighborhood),
            city = COALESCE(EXCLUDED.city, places.city),
            address = COALESCE(EXCLUDED.address, places.address),
            opening_hours = COALESCE(EXCLUDED.opening_hours, places.opening_hours),
            updated_at = NOW()
        `;
      }

      const refreshed = await sql`
        SELECT osm_id, name, category, neighborhood, city, lat, lng,
               address, opening_hours, is_oria_recommended, like_count, updated_at
        FROM places
        WHERE lat BETWEEN ${minLat} AND ${maxLat}
          AND lng BETWEEN ${minLng} AND ${maxLng}
        ORDER BY like_count DESC
        LIMIT 100
      `;
      return res.status(200).json({ places: refreshed, source: 'overpass+neon' });
    } catch (overpassErr) {
      return res.status(200).json({ places: cached, source: 'neon-stale' });
    }
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Database error' });
  }
};
