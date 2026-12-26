import { getSql } from '@/lib/db/neon';
import { fetchPlacesInBounds } from '@/lib/overpass';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const minLat = Number(url.searchParams.get('minLat'));
  const minLng = Number(url.searchParams.get('minLng'));
  const maxLat = Number(url.searchParams.get('maxLat'));
  const maxLng = Number(url.searchParams.get('maxLng'));
  const city = url.searchParams.get('city') ?? '';

  if ([minLat, minLng, maxLat, maxLng].some((v) => Number.isNaN(v))) {
    return Response.json(
      { error: 'Invalid bounding box parameters (minLat, minLng, maxLat, maxLng).' },
      { status: 400 }
    );
  }

  try {
    const sql = getSql();

    // 1. Check cached places inside the bounding box
    const cached = await sql`
      SELECT osm_id, name, category, neighborhood, city, lat, lng,
             address, opening_hours, is_oria_recommended, like_count, updated_at
      FROM places
      WHERE lat BETWEEN ${minLat} AND ${maxLat}
        AND lng BETWEEN ${minLng} AND ${maxLng}
      ORDER BY like_count DESC
      LIMIT 100
    `;

    // 2. If few/no cached places exist, fetch live from Overpass and upsert
    if (cached.length < 5) {
      try {
        const live = await fetchPlacesInBounds(
          { south: minLat, west: minLng, north: maxLat, east: maxLng },
          city
        );

        for (const p of live) {
          await sql`
            INSERT INTO places (
              osm_id, name, category, neighborhood, city, lat, lng,
              address, opening_hours, is_oria_recommended, like_count, updated_at
            )
            VALUES (
              ${p.osm_id}, ${p.name}, ${p.category}, ${p.neighborhood}, ${p.city},
              ${p.lat}, ${p.lng}, ${p.address ?? null}, ${p.opening_hours ?? null},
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
        return Response.json({ places: refreshed, source: 'overpass+neon' });
      } catch (overpassErr: any) {
        // Return whatever Neon had cached if Overpass rate-limits or times out
        return Response.json({
          places: cached,
          source: 'neon-stale',
          warning: overpassErr?.message || 'Overpass API unavailable',
        });
      }
    }

    return Response.json({ places: cached, source: 'neon' });
  } catch (err: any) {
    return Response.json(
      { error: err?.message || 'Database error loading places.' },
      { status: 500 }
    );
  }
}
