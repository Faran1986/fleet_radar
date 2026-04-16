import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '';

export function useSocket() {
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState({});
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = io(SOCKET_URL || window.location.origin, {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', (error) => {
      console.warn('Socket.io connection error:', error.message);
    });
    socket.on('vehicle-update', (payload) => {
      if (payload && Array.isArray(payload.vehicles)) {
        setVehicles(payload.vehicles);
      }
      if (payload && payload.routes && typeof payload.routes === 'object') {
        setRoutes(payload.routes);
      }
    });
    return () => socket.disconnect();
  }, []);

  return { vehicles, routes, connected };
}
