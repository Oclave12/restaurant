require('dotenv').config();
const Fastify = require('fastify');
const cors = require('fastify-cors');
const formbody = require('fastify-formbody');
const websocket = require('fastify-websocket');
const http = require('http');
const socketio = require('socket.io');

const prisma = require('./db');
const menuRoutes = require('./routes/menu');
const staffRoutes = require('./routes/staff');
const ordersRoutes = require('./routes/orders');

const realtime = require('./utils/realtime');

const PORT = process.env.PORT || 4000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';

const fastify = Fastify({ logger: true });
fastify.register(cors, { origin: FRONTEND_ORIGIN });
fastify.register(formbody);

// register routes
fastify.register(menuRoutes);
fastify.register(staffRoutes);
fastify.register(ordersRoutes);

const server = http.createServer(fastify.server);

// attach socket.io
const io = new socketio.Server(server, {
  cors: { origin: FRONTEND_ORIGIN, methods: ["GET","POST"] }
});

io.on('connection', (socket) => {
  // client should join 'site:{siteId}' and optional station channels 'site:{siteId}:kitchen'
  socket.on('join', ({ siteId, station }) => {
    if(siteId) {
      socket.join(`site:${siteId}`);
      if(station) socket.join(`site:${siteId}:${station}`);
      fastify.log.info(`Socket ${socket.id} joined site:${siteId} station:${station || 'none'}`);
    }
  });

  socket.on('leave', ({ siteId, station }) => {
    if(siteId) {
      socket.leave(`site:${siteId}`);
      if(station) socket.leave(`site:${siteId}:${station}`);
    }
  });

  socket.on('disconnect', () => {
    fastify.log.info('socket disconnect', socket.id);
  });
});

realtime.init(io);

// make realtime accessible in fastify
fastify.decorate('realtime', realtime);

// start both servers
server.listen(PORT, () => {
  fastify.log.info(`Server listening on ${PORT}`);
  fastify.ready().then(() => {
    fastify.log.info("Fastify ready");
  });
});
