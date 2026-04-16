import { MapContainer, TileLayer } from 'react-leaflet';
import { VehicleMarkers } from './VehicleMarkers';
import { RoutePolylines } from './RoutePolylines';

const CENTER = [52.52, 13.405];
const ZOOM = 12;

export function MapView({ vehicles, routes, selectedId, onSelectVehicle }) {
  return (
    <MapContainer
      center={CENTER}
      zoom={ZOOM}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <RoutePolylines routes={routes} />
      <VehicleMarkers
        vehicles={vehicles}
        selectedId={selectedId}
        onSelectVehicle={onSelectVehicle}
      />
    </MapContainer>
  );
}
