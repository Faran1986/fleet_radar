import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { apiRoutes } from './routes.js';
import { startSimulator } from './simulator.js';
import { getStore } from './store.js';
import { registerConsumer } from './consumer.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' },
});

app.use(cors());
app.use(express.json());
app.use('/api', apiRoutes);

const store = getStore();
registerConsumer(store, io);
startSimulator(store.injectEvent.bind(store));

const BROADCAST_INTERVAL_MS = 150;
setInterval(() => {
  const snapshot = store.getSnapshot();
  if (snapshot.vehicles.length > 0 || Object.keys(snapshot.routes).length > 0) {
    io.to('operators').emit('vehicle-update', snapshot);
  }
}, BROADCAST_INTERVAL_MS);

io.on('connection', (socket) => {
  socket.join('operators');
  socket.emit('vehicle-update', store.getSnapshot());
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Fleet Radar backend on http://localhost:${PORT}`);
});
