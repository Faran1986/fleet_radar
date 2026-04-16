/** Simulated Kafka-style event source: telemetry and route events. */

import { STATUS } from './store.js';
import { getStore } from './store.js';

const NUM_VEHICLES = 100;
const CENTER_LAT = 52.52;
const CENTER_LNG = 13.405;
const BBOX_DEG = 0.08;

function randomIn(min, max) {
  return min + Math.random() * (max - min);
}

function pickRandom(arr, n) {
  const copy = [...arr];
  for (let i = 0; i < n && i < copy.length; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

/** Generate a short route (polyline) from (lat, lng) */
function generateRouteFrom(lat, lng, numPoints = 8) {
  const coords = [[lat, lng]];
  let curLat = lat;
  let curLng = lng;
  for (let i = 0; i < numPoints - 1; i++) {
    curLat += randomIn(-0.008, 0.008);
    curLng += randomIn(-0.012, 0.012);
    coords.push([curLat, curLng]);
  }
  return coords;
}

export function startSimulator(injectEvent) {
  const vehicleIds = Array.from({ length: NUM_VEHICLES }, (_, i) => `v-${i + 1}`);
  const statuses = [STATUS.FREE, STATUS.WITH_CUSTOMER, STATUS.EN_ROUTE];

  // Bootstrap: initial positions and status for all vehicles
  // Create diverse battery levels for testing: some low, some medium, some high
  for (let i = 0; i < vehicleIds.length; i++) {
    const id = vehicleIds[i];
    let batteryPct;
    // Create test vehicles with different battery levels
    if (i < 5) {
      batteryPct = randomIn(5, 19); // Low battery (<20%) - red
    } else if (i < 15) {
      batteryPct = randomIn(20, 49); // Medium battery (20-50%) - yellow
    } else if (i < 25) {
      batteryPct = randomIn(50, 80); // Good battery (50-80%) - green
    } else {
      batteryPct = randomIn(80, 100); // High battery (80-100%) - green
    }
    
    injectEvent({
      type: 'telemetry',
      vehicleId: id,
      lat: CENTER_LAT + randomIn(-BBOX_DEG, BBOX_DEG),
      lng: CENTER_LNG + randomIn(-BBOX_DEG, BBOX_DEG),
      heading: randomIn(0, 360),
      batteryPct,
      status: statuses[Math.floor(Math.random() * statuses.length)],
    });
  }

  // Track vehicles that should become stale (stop updating after 5 seconds)
  const staleVehicles = new Set();
  const vehicleLastUpdate = new Map();
  
  // Mark some vehicles to become stale for testing
  setTimeout(() => {
    // After 5 seconds, mark 3 random vehicles to stop updating
    const toMakeStale = pickRandom(vehicleIds, 3);
    toMakeStale.forEach(id => staleVehicles.add(id));
  }, 5000);

  // Telemetry: every 600ms, update 8–15 random vehicles
  // Skip vehicles marked as stale to test stale detection
  setInterval(() => {
    const n = Math.floor(randomIn(8, 16));
    const available = vehicleIds.filter(id => !staleVehicles.has(id));
    const selected = pickRandom(available, Math.min(n, available.length));
    
    for (const vehicleId of selected) {
      const lat = CENTER_LAT + randomIn(-BBOX_DEG, BBOX_DEG);
      const lng = CENTER_LNG + randomIn(-BBOX_DEG, BBOX_DEG);
      
      // Get current vehicle state to maintain battery level trends
      const store = getStore();
      const current = store.getVehicle(vehicleId);
      let batteryPct;
      
      if (current) {
        // Gradually change battery, but maintain test ranges
        const change = randomIn(-1, 1);
        batteryPct = Math.max(5, Math.min(100, current.batteryPct + change));
        
        // Keep some vehicles in low battery range for testing
        if (current.batteryPct < 20) {
          batteryPct = Math.max(5, Math.min(25, current.batteryPct + randomIn(-0.5, 0.5)));
        } else if (current.batteryPct < 50) {
          batteryPct = Math.max(20, Math.min(55, current.batteryPct + randomIn(-1, 1)));
        }
      } else {
        // Fallback for new vehicles
        batteryPct = Math.max(5, Math.min(100, randomIn(-2, 2) + (Math.random() > 0.7 ? 50 : 80)));
      }
      
      injectEvent({
        type: 'telemetry',
        vehicleId,
        lat,
        lng,
        heading: randomIn(0, 360),
        batteryPct,
        status: statuses[Math.floor(Math.random() * 3)],
      });
      
      vehicleLastUpdate.set(vehicleId, Date.now());
    }
  }, 600);

  // Route assignments: every 3s, assign route to 1–2 vehicles, clear 0–1; cap ~10 EN_ROUTE
  let enRouteCount = 0;
  const maxEnRoute = 10;
  setInterval(() => {
    const store = getStore();
    const snap = store.getSnapshot();
    const currentEnRoute = snap.vehicles.filter((v) => v.status === STATUS.EN_ROUTE).length;
    const routes = snap.routes || {};
    const withRoute = new Set(Object.keys(routes));

    if (currentEnRoute < maxEnRoute && Math.random() > 0.4) {
      const freeOrCustomer = snap.vehicles.filter(
        (v) => v.status !== STATUS.EN_ROUTE && !withRoute.has(v.id)
      );
      if (freeOrCustomer.length > 0) {
        const v = freeOrCustomer[Math.floor(Math.random() * freeOrCustomer.length)];
        const coords = generateRouteFrom(v.lat, v.lng);
        injectEvent({ type: 'route', vehicleId: v.id, coordinates: coords });
        enRouteCount++;
      }
    }
    if (Object.keys(routes).length > 0 && Math.random() > 0.6) {
      const ids = Object.keys(routes);
      const toClear = ids[Math.floor(Math.random() * ids.length)];
      injectEvent({ type: 'route_clear', vehicleId: toClear });
    }
  }, 3000);
}
