import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import CONFIG from '../config';

// Perbaiki URL ikon default Leaflet agar terbundel dengan benar oleh Vite.
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const TILE_LAYERS = {
  OpenStreetMap: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  'Citra Satelit (Esri)': {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
  },
  'Peta Terang (Carto)': {
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; CARTO',
    subdomains: 'abcd',
  },
  'Peta Gelap (Carto)': {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; CARTO',
    subdomains: 'abcd',
  },
};

function themeDefaultLayer(baseLayers, theme) {
  return theme === 'dark' ? baseLayers['Peta Gelap (Carto)'] : baseLayers.OpenStreetMap;
}

// Buat peta Leaflet dengan beberapa tile layer + layer control (kriteria multiple tile layer).
export function createStoryMap(element, { center = CONFIG.DEFAULT_MAP_CENTER, zoom = CONFIG.DEFAULT_MAP_ZOOM } = {}) {
  const map = L.map(element, { center, zoom });

  const baseLayers = {};
  Object.entries(TILE_LAYERS).forEach(([name, options]) => {
    const layerOptions = { attribution: options.attribution };
    if (options.subdomains) layerOptions.subdomains = options.subdomains;
    baseLayers[name] = L.tileLayer(options.url, layerOptions);
  });

  let activeThemeLayer = themeDefaultLayer(baseLayers, document.documentElement.dataset.theme);
  activeThemeLayer.addTo(map);
  L.control.layers(baseLayers, {}, { position: 'topright' }).addTo(map);
  map.on('baselayerchange', (event) => {
    activeThemeLayer = event.layer;
  });

  const updateThemeLayer = (event) => {
    const nextLayer = themeDefaultLayer(baseLayers, event.detail?.theme);
    if (activeThemeLayer === nextLayer) return;
    map.removeLayer(activeThemeLayer);
    nextLayer.addTo(map);
    activeThemeLayer = nextLayer;
  };
  window.addEventListener('storyshare:themechange', updateThemeLayer);
  map.on('unload', () => window.removeEventListener('storyshare:themechange', updateThemeLayer));

  return map;
}

export function highlightMarker(map, marker, zoomLevel = 14) {
  map.flyTo(marker.getLatLng(), zoomLevel, { duration: 0.6 });
  marker.openPopup();
}
