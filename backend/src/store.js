/** In-memory store: vehicles and routes. Updated only by event consumer. */

const STATUS = Object.freeze({ FREE: 'FREE', WITH_CUSTOMER: 'WITH_CUSTOMER', EN_ROUTE: 'EN_ROUTE' });

function createStore() {
  const vehicles = new Map();
  const routes = new Map();

  function getVehicle(id) {
    return vehicles.get(id) ?? null;
  }

  function updateVehicle(id, data) {
    const existing = vehicles.get(id);
    const vehicle = {
      id,
      lat: data.lat ?? existing?.lat ?? 0,
      lng: data.lng ?? existing?.lng ?? 0,
      heading: data.heading ?? existing?.heading ?? 0,
      batteryPct: data.batteryPct ?? existing?.batteryPct ?? 100,
      status: data.status ?? existing?.status ?? STATUS.FREE,
      lastEventAt: Date.now(),
    };
    vehicles.set(id, vehicle);
    return vehicle;
  }

  function setRoute(vehicleId, coordinates) {
    routes.set(vehicleId, { vehicleId, coordinates });
  }

  function clearRoute(vehicleId) {
    routes.delete(vehicleId);
  }

  function getSnapshot() {
    const vehiclesList = Array.from(vehicles.values());
    const routesObj = {};
    for (const [vid, r] of routes) {
      routesObj[vid] = r;
    }
    return { vehicles: vehiclesList, routes: routesObj };
  }

  /** Called by simulator to push an event into the consumer pipeline */
  function injectEvent(event) {
    if (typeof this._consumer === 'function') {
      this._consumer(event);
    }
  }

  return {
    getVehicle,
    updateVehicle,
    setRoute,
    clearRoute,
    getSnapshot,
    injectEvent,
    get _consumer() {
      return this.__consumer;
    },
    set _consumer(fn) {
      this.__consumer = fn;
    },
  };
}

let store;
export function getStore() {
  if (!store) store = createStore();
  return store;
}
export { STATUS };
