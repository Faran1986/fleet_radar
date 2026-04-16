/** Event consumer: applies Kafka-style events to the store. */

import { STATUS } from './store.js';

export function registerConsumer(store, io) {
  store._consumer = (event) => {
    if (!event || !event.type) return;
    switch (event.type) {
      case 'telemetry': {
        const { vehicleId, lat, lng, heading, batteryPct, status } = event;
        if (vehicleId != null) {
          store.updateVehicle(vehicleId, {
            lat,
            lng,
            heading,
            batteryPct,
            status,
          });
        }
        break;
      }
      case 'route': {
        const { vehicleId, coordinates } = event;
        if (vehicleId && Array.isArray(coordinates)) {
          store.setRoute(vehicleId, coordinates);
          store.updateVehicle(vehicleId, { status: STATUS.EN_ROUTE });
        }
        break;
      }
      case 'route_clear': {
        const { vehicleId } = event;
        if (vehicleId) {
          store.clearRoute(vehicleId);
          store.updateVehicle(vehicleId, { status: STATUS.FREE });
        }
        break;
      }
      default:
        break;
    }
  };
}
