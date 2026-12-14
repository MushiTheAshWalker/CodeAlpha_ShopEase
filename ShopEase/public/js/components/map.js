// Leaflet + OpenStreetMap helpers. Leaflet is loaded by the page as window.L.
import { html } from './ui.js';

export function createMap(element, center = [23.78, 90.4], zoom = 11) {
  const map = L.map(element).setView(center, zoom);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  return map;
}

export function dot(map, position, color, label) {
  const icon = L.divIcon({ className: '', html: `<div class="map-dot" style="width:20px;height:20px;background:${color}"></div>`, iconSize: [20, 20], iconAnchor: [10, 10] });
  return L.marker(position, { icon, title: label }).addTo(map).bindPopup(String(html`${label}`));
}

const point = (lat, lng) => (lat === null || lng === null || lat === undefined ? null : [Number(lat), Number(lng)]);

// Draws warehouse, destination, the connecting line and (only if recorded) the courier.
export function drawShipment(element, shipment, destinationLabel) {
  const origin = point(shipment.origin_lat, shipment.origin_lng);
  const destination = point(shipment.dest_lat, shipment.dest_lng);
  const courier = point(shipment.courier_lat, shipment.courier_lng);
  const map = createMap(element, origin || destination || undefined);
  if (origin) dot(map, origin, '#1f4d3a', shipment.origin_name);
  if (destination) dot(map, destination, '#a33a2a', destinationLabel);
  if (origin && destination) L.polyline([origin, destination], { color: '#1f4d3a', weight: 3, dashArray: '6 8' }).addTo(map);
  if (courier) dot(map, courier, '#d99a2b', 'Courier: last recorded position');
  const points = [origin, destination, courier].filter(Boolean);
  if (points.length > 1) map.fitBounds(points, { padding: [40, 40] });
  return map;
}
