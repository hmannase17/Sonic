import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { ENV } from './lib/env.js';

import authRoutes from './routes/auth.route.js';
import roomRoutes from './routes/room.route.js';

const app = express();

// Important CORS
app.use(cors({origin: "http://localhost:5173", credentials: true}));

// Middleware
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);

app.get("/" , (req, res) => {
    console.log("USER visited"); // fix this and continue
    // console.log(authRoutes); // fix this and continue
    res.send("<h1>Hello</h1>");
    
})

const PORT = ENV.PORT || 3000 ;

app.listen(PORT, (req, res) => {
    console.log("hey, thanks for joining TWIN");
})

