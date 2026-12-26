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

const OVERPASS_MIRRORS = [
  'https://overpass.kumi.systems/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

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
 * Automatically tries multiple public mirrors if one is busy or rate-limited.
 */
export async function fetchPlacesInBounds(
  bounds: MapBounds,
  cityFallback = '',
  signal?: AbortSignal
): Promise<Place[]> {
  const bbox = `${bounds.south.toFixed(4)},${bounds.west.toFixed(4)},${bounds.north.toFixed(4)},${bounds.east.toFixed(4)}`;
  const query = `[out:json][timeout:10];(node["amenity"~"cafe|bar|restaurant"]["name"](${bbox});node["shop"="bakery"]["name"](${bbox});node["tourism"~"gallery|museum|viewpoint"]["name"](${bbox});node["leisure"~"park|garden"]["name"](${bbox}););out body 45;`;

  let lastError: Error | null = null;

  for (const endpoint of OVERPASS_MIRRORS) {
    try {
      const response = await fetch(`${endpoint}?data=${encodeURIComponent(query)}`, {
        method: 'GET',
        signal,
      });
      if (!response.ok) {
        lastError = new Error(`Overpass ${response.status} from ${endpoint}`);
        continue;
      }

      const data = (await response.json()) as { elements?: OverpassElement[] };
      const elements = data.elements ?? [];

      return elements
        .filter((el) => el.tags?.name && (el.lat ?? el.center?.lat) && (el.lon ?? el.center?.lon))
        .slice(0, 45)
        .map((el) => {
          const tags = el.tags ?? {};
          const lat = el.lat ?? el.center?.lat ?? 0;
          const lng = el.lon ?? el.center?.lon ?? 0;
          return {
            osm_id: `${el.type}/${el.id}`,
            name: tags.name,
            category: mapTagsToCategory(tags),
            neighborhood:
              tags['addr:suburb'] || tags['addr:quarter'] || tags['addr:district'] || cityFallback,
            city: tags['addr:city'] || cityFallback,
            lat,
            lng,
            address: formatAddress(tags),
            opening_hours: tags.opening_hours,
            website: tags.website || tags['contact:website'],
            is_oria_recommended: false,
            like_count: 0,
          };
        });
    } catch (err: any) {
      if (err?.name === 'AbortError') throw err;
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError ?? new Error('All Overpass mirrors are currently busy.');
}
