import { getSql } from '@/lib/db/neon';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const userId = url.searchParams.get('user_id');

  if (!userId) {
    return Response.json({ error: 'Missing user_id.' }, { status: 400 });
  }

  try {
    const sql = getSql();
    const collections = await sql`
      SELECT c.id, c.user_id, c.title, c.category_label, c.is_public, c.created_at,
             COALESCE(ARRAY_AGG(cp.place_osm_id) FILTER (WHERE cp.place_osm_id IS NOT NULL), '{}') AS place_ids
      FROM collections c
      LEFT JOIN collection_places cp ON cp.collection_id = c.id
      WHERE c.user_id = ${userId}
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `;

    return Response.json({ collections });
  } catch (err: any) {
    return Response.json(
      { error: err?.message || 'Database error loading collections.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: 'create' | 'toggle_place';
      user_id?: string;
      title?: string;
      category_label?: string;
      is_public?: boolean;
      collection_id?: string;
      place_osm_id?: string;
    };

    const sql = getSql();

    if (body.action === 'toggle_place') {
      if (!body.collection_id || !body.place_osm_id) {
        return Response.json(
          { error: 'Missing collection_id or place_osm_id.' },
          { status: 400 }
        );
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
        return Response.json({ added: false });
      }
      await sql`
        INSERT INTO collection_places (collection_id, place_osm_id)
        VALUES (${body.collection_id}, ${body.place_osm_id})
        ON CONFLICT DO NOTHING
      `;
      return Response.json({ added: true });
    }

    if (!body.user_id || !body.title?.trim()) {
      return Response.json(
        { error: 'Missing user_id or title.' },
        { status: 400 }
      );
    }

    const [created] = await sql`
      INSERT INTO collections (user_id, title, category_label, is_public)
      VALUES (${body.user_id}, ${body.title.trim()}, ${body.category_label?.trim() || 'Curated'}, ${body.is_public ?? true})
      RETURNING id, user_id, title, category_label, is_public, created_at
    `;

    return Response.json({ collection: { ...created, place_ids: [] } }, { status: 201 });
  } catch (err: any) {
    return Response.json(
      { error: err?.message || 'Database error saving collection.' },
      { status: 500 }
    );
  }
}
