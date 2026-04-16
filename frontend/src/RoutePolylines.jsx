import { Polyline } from 'react-leaflet';

const ROUTE_OPTIONS = { color: '#f97316', weight: 4, opacity: 0.8 };

export function RoutePolylines({ routes }) {
  if (!routes || typeof routes !== 'object') return null;
  return (
    <>
      {Object.entries(routes).map(([vehicleId, route]) => {
        const coords = route?.coordinates;
        if (!Array.isArray(coords) || coords.length < 2) return null;
        const positions = coords.map((c) => [c[0], c[1]]);
        return <Polyline key={vehicleId} positions={positions} pathOptions={ROUTE_OPTIONS} />;
      })}
    </>
  );
}
