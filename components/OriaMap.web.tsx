import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '@/constants/theme';
import type { OriaMapProps } from './OriaMap.types';

const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

const ICON_SVG: Record<string, string> = {
  cafe: '<path d="M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>',
  bakery: '<path d="M4.6 13.11l5.79-3.21c1.89-1.05 4.79 1.78 3.71 3.71l-3.22 5.81C8.8 23.16.79 15.23 4.6 13.11z"/>',
  wine: '<path d="M8 22h8M7 10h10M12 15v7M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/>',
  food: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  gallery: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  garden: '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0ZM7 16v6M13 19v3M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>',
  view: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
};

function loadLeaflet(): Promise<any> {
  const win = window as any;
  if (win.L) return Promise.resolve(win.L);

  if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = LEAFLET_CSS;
    document.head.appendChild(link);
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${LEAFLET_JS}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(win.L));
      return;
    }
    const script = document.createElement('script');
    script.src = LEAFLET_JS;
    script.async = true;
    script.onload = () => resolve(win.L);
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

export function OriaMap({
  places,
  selectedId,
  center,
  onSelectPlace,
  onBoundsChange,
  appearance = 'warm',
}: OriaMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    let mounted = true;
    loadLeaflet()
      .then((L) => {
        if (!mounted || !containerRef.current || mapRef.current) return;
        const map = L.map(containerRef.current, {
          center: [center.lat, center.lng],
          zoom: 14,
          zoomControl: false,
          attributionControl: false,
          dragging: true,
          touchZoom: true,
          scrollWheelZoom: true,
          tap: true,
        });

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '© OpenStreetMap contributors',
        }).addTo(map);

        const emitBounds = () => {
          if (!onBoundsChange) return;
          const b = map.getBounds();
          onBoundsChange({
            south: b.getSouth(),
            west: b.getWest(),
            north: b.getNorth(),
            east: b.getEast(),
          });
        };

        map.on('moveend', emitBounds);
        // Load places immediately on initial mount before the user pans
        emitBounds();

        mapRef.current = map;
      })
      .catch(() => {});

    return () => {
      mounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Recenter Leaflet map when user's GPS coordinates update
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
  }, [center.lat, center.lng]);

  useEffect(() => {
    const win = window as any;
    const L = win.L;
    const map = mapRef.current;
    if (!L || !map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    places.forEach((place) => {
      const isSelected = place.osm_id === selectedId;
      const likes = place.like_count;
      const isDot = likes === 0;
      const height = isDot ? 26 : likes < 10 ? 32 : likes < 50 ? 38 : 44;
      const bg = isSelected
        ? Colors.obsidian
        : place.is_oria_recommended
        ? '#FFF6F0'
        : Colors.background;
      const fg = isSelected ? '#FFFFFF' : Colors.obsidian;
      const border = isSelected || place.is_oria_recommended ? Colors.obsidian : Colors.border;
      const svg = `<svg width="${isDot ? 13 : 14}" height="${isDot ? 13 : 14}" viewBox="0 0 24 24" fill="none" stroke="${fg}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON_SVG[place.category] || ICON_SVG.cafe}</svg>`;

      const html = `
        <div style="
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:5px;
          height:${height}px;
          min-width:${isDot ? height : 0}px;
          padding:${isDot ? '0' : '0 11px'};
          border-radius:9999px;
          background:${bg};
          color:${fg};
          border:1px solid ${border};
          font-family:Inter, -apple-system, sans-serif;
          font-size:${likes < 10 ? 12 : likes < 50 ? 13 : 14}px;
          font-weight:500;
          box-shadow:0 3px 10px rgba(17,17,17,${isSelected ? '0.18' : '0.09'});
          cursor:pointer;
          white-space:nowrap;
        ">
          ${svg}
          ${isDot ? '' : `<span>${likes}</span>`}
        </div>
      `;

      const icon = L.divIcon({
        html,
        className: 'oria-leaflet-pin',
        iconSize: [0, 0],
        iconAnchor: [16, height / 2],
      });

      const marker = L.marker([place.lat, place.lng], { icon })
        .addTo(map)
        .on('click', () => onSelectPlace(place));

      markersRef.current.push(marker);
    });
  }, [places, selectedId, onSelectPlace]);

  return (
    <View style={styles.container}>
      <div
        ref={containerRef}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          touchAction: 'none',
          filter:
            appearance === 'warm'
              ? 'sepia(0.18) saturate(0.75) brightness(1.03) contrast(0.95)'
              : 'grayscale(0.45) brightness(1.04) contrast(0.94)',
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    minHeight: 400,
    backgroundColor: '#EAE6DC',
  },
});
