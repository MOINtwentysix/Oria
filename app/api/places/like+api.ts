import { getSql } from '@/lib/db/neon';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { place_osm_id?: string; user_id?: string };
    const { place_osm_id, user_id } = body;

    if (!place_osm_id || !user_id) {
      return Response.json(
        { error: 'Missing place_osm_id or user_id.' },
        { status: 400 }
      );
    }

    const sql = getSql();

    const existing = await sql`
      SELECT 1 FROM place_likes
      WHERE place_osm_id = ${place_osm_id} AND user_id = ${user_id}
      LIMIT 1
    `;

    let liked = false;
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
      return Response.json({
        liked: false,
        like_count: updated?.like_count ?? 0,
      });
    } else {
      liked = true;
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
      return Response.json({
        liked,
        like_count: updated?.like_count ?? 1,
      });
    }
  } catch (err: any) {
    return Response.json(
      { error: err?.message || 'Database error toggling like.' },
      { status: 500 }
    );
  }
}
