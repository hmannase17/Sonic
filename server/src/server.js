import express from 'express';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { Server } from 'socket.io';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { ENV } from './lib/env.js';
import { connectUserStore } from './DB/userStore.js';

import authRoutes from './routes/auth.route.js';
import roomRoutes from './routes/room.route.js';
import trackRoutes from './routes/track.route.js';
import { setupRoomSockets } from './socket/socket.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!ENV.JWT_SECRET) throw new Error("JWT_SECRET is required.");

const app = express();
const server = createServer(app);
const clientOrigin = new URL(ENV.CLIENT_URL || 'http://localhost:5173').origin;

// Important CORS
const corsOptions = { origin: clientOrigin, credentials: true };
app.use(cors(corsOptions));

const io = new Server(server, {
    cors: corsOptions,
    allowRequest: (req, next) => {
        const origin = req.headers.origin;
        const sameOrigin = origin === 'https://' + req.headers.host || origin === 'http://' + req.headers.host;
        next(null, !origin || origin === clientOrigin || sameOrigin);
    }
});
app.locals.publishRoom = setupRoomSockets(io);

// Middleware
app.use(express.json());
app.use(cookieParser());

// Static Audio Files
const audioFolder = ENV.NODE_ENV === 'production' ? 'DB/demoTrackAudio' : 'DB/trackAudio';
app.use('/trackAudio', express.static(path.join(__dirname, audioFolder)));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/tracks', trackRoutes);

// Serve the built client and its room links from the same origin
const clientDist = path.resolve(__dirname, '../../client/dist');
const clientIndex = path.join(clientDist, 'index.html');
if (existsSync(clientIndex)) {
    app.use(express.static(clientDist));
    app.get(/^\/(?!api(?:\/|$)|trackAudio(?:\/|$)|socket\.io(?:\/|$))/, (req, res) => {
        res.sendFile(clientIndex);
    });
} else {
    app.get('/', (req, res) => {
        res.send('<h1>Sonic Music Server</h1>');
    });
}

// Return a JSON error if a database request fails
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    console.error("Request failed:", error.name);
    return res.status(error.status || 500).json({
        success: false,
        message: error.status === 400 ? "Invalid request." : "Internal Server Error"
    });
});

await connectUserStore();

const PORT = ENV.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Sonic server running on port ${PORT}`);
});
