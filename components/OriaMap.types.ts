import type { Place } from '@/lib/db/schema';
import type { MapBounds } from '@/lib/overpass';

export interface OriaMapProps {
  places: Place[];
  selectedId?: string | null;
  center: { lat: number; lng: number };
  onSelectPlace: (place: Place) => void;
  onBoundsChange?: (bounds: MapBounds) => void;
  appearance?: 'warm' | 'minimal';
}
