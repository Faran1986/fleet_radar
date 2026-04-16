import { CircleMarker, Popup } from 'react-leaflet';

const STATUS_COLORS = {
  FREE: '#22c55e',
  WITH_CUSTOMER: '#3b82f6',
  EN_ROUTE: '#f97316',
};

const RADIUS = 8;
const LOW_BATTERY_THRESHOLD = 20;

export function VehicleMarkers({ vehicles, selectedId, onSelectVehicle }) {
  return (
    <>
      {vehicles.map((v) => {
        const color = STATUS_COLORS[v.status] || '#666';
        const isSelected = v.id === selectedId;
        const isLowBattery = v.batteryPct < LOW_BATTERY_THRESHOLD;
        
        // Determine border color and weight
        // Priority: Selected > Low Battery > Normal
        let borderColor = '#fff';
        let borderWeight = 1.5;
        
        if (isSelected) {
          borderColor = '#000';
          borderWeight = 3;
        } else if (isLowBattery) {
          borderColor = '#dc2626'; // Red-600 (Tailwind red-600)
          borderWeight = 3;
        }
        
        return (
          <CircleMarker
            key={v.id}
            center={[v.lat, v.lng]}
            radius={isSelected ? RADIUS + 4 : RADIUS}
            pathOptions={{
              fillColor: color,
              color: borderColor,
              weight: borderWeight,
              fillOpacity: 0.9,
            }}
            eventHandlers={{
              click: () => onSelectVehicle(v.id),
            }}
          >
            <Popup>
              <div style={{ minWidth: 140 }}>
                <strong>{v.id}</strong>
                <br />
                Status: {v.status} | Battery: {Math.round(v.batteryPct)}%
                {isLowBattery && (
                  <>
                    <br />
                    <span style={{ color: '#dc2626', fontWeight: 'bold' }}>
                       Low Battery
                    </span>
                  </>
                )}
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </>
  );
}
