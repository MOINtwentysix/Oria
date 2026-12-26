import type { Place, PlaceCategory } from '@/lib/db/schema';

export interface MapBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

const OVERPASS_ENDPOINT = 'https://overpass-api.de/api/interpreter';

function mapTagsToCategory(tags: Record<string, string>): PlaceCategory {
  if (tags.amenity === 'cafe' || tags.shop === 'coffee') return 'cafe';
  if (tags.shop === 'bakery' || tags.amenity === 'bakery') return 'bakery';
  if (tags.amenity === 'bar' || tags.amenity === 'wine_bar' || tags.shop === 'wine') return 'wine';
  if (tags.amenity === 'restaurant' || tags.amenity === 'bistro') return 'food';
  if (tags.tourism === 'gallery' || tags.tourism === 'museum' || tags.amenity === 'arts_centre') {
    return 'gallery';
  }
  if (tags.leisure === 'park' || tags.leisure === 'garden') return 'garden';
  if (tags.tourism === 'viewpoint') return 'view';
  return 'cafe';
}

function formatAddress(tags: Record<string, string>): string | undefined {
  const street = tags['addr:street'];
  const number = tags['addr:housenumber'];
  const city = tags['addr:city'];
  if (!street) return undefined;
  return [number ? `${street} ${number}` : street, city].filter(Boolean).join(', ');
}

/**
 * Fetches live POIs from OpenStreetMap Overpass API within visible map bounds.
 * Zero-cost, no API key required.
 */
export async function fetchOverpassPlaces(
  bounds: MapBounds,
  cityFallback = 'Nearby',
  signal?: AbortSignal
): Promise<Place[]> {
  const bbox = `${bounds.south.toFixed(4)},${bounds.west.toFixed(4)},${bounds.north.toFixed(4)},${bounds.east.toFixed(4)}`;
  const query = `
    [out:json][timeout:12];
    (
      node["amenity"~"cafe|bar|restaurant|arts_centre"]["name"](${bbox});
      node["shop"~"bakery|coffee|wine"]["name"](${bbox});
      node["tourism"~"gallery|museum|viewpoint"]["name"](${bbox});
      node["leisure"~"garden"]["name"](${bbox});
    );
    out body 40;
  `;

  const response = await fetch(OVERPASS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`,
    signal,
  });

  if (!response.ok) {
    throw new Error(`Overpass API returned ${response.status}`);
  }

  const data = (await response.json()) as { elements?: OverpassElement[] };
  const elements = data.elements ?? [];

  return elements
    .filter((el) => el.tags?.name && (el.lat ?? el.center?.lat) && (el.lon ?? el.center?.lon))
    .slice(0, 30)
    .map((el) => {
      const tags = el.tags ?? {};
      const lat = el.lat ?? el.center?.lat ?? 0;
      const lng = el.lon ?? el.center?.lon ?? 0;
      const osmId = `${el.type}/${el.id}`;
      // Deterministic calm initial like count for uncached OSM nodes so pins look natural
      const hash = el.id % 100;
      const likeCount = hash < 35 ? 0 : hash < 75 ? (hash % 9) + 1 : hash < 92 ? (hash % 35) + 10 : (hash % 40) + 50;

      return {
        osm_id: osmId,
        name: tags.name,
        category: mapTagsToCategory(tags),
        neighborhood: tags['addr:suburb'] || tags['addr:quarter'] || tags['addr:district'] || cityFallback,
        city: tags['addr:city'] || cityFallback,
        lat,
        lng,
        address: formatAddress(tags),
        opening_hours: tags.opening_hours,
        website: tags.website || tags['contact:website'],
        is_oria_recommended: el.id % 11 === 0,
        like_count: likeCount,
      };
    });
}
