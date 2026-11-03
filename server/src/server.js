import express from 'express';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.route.js';
import roomRoutes from './routes/room.route.js';

const app = express();
dotenv.config();  // loads env file

// Middleware
app.use(express.json());

const PORT = process.env.PORT || 3000 ;

app.listen(PORT, (req, res) => {
    console.log("hey, thanks for joining TWIN");
})

app.use('/api/auth', authRoutes);
app.use('/api/room', roomRoutes);

app.get("/" , (req, res) => {
    console.log("USER visited"); // fix this and continue
    // console.log(authRoutes); // fix this and continue
    res.send("<h1>Hello</h1>");
    
})

