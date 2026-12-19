import jwt from 'jsonwebtoken';
import { ENV } from '../lib/env.js';
import { findUserByUsername } from '../DB/userStore.js';
import { getCurrentRoomId } from '../services/room.service.js';

export const authenticateUser = async (req, res, next) => {
    const token = req.cookies.jwt;  // cookie-parser is being used here
    if (!token) return res.status(401).json({
        success: false,
        message: "Unauthorized - No token provided"
    });

    let username;
    try {
        username = jwt.verify(token, ENV.JWT_SECRET).username;
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized - Invalid token"
        });
    }

    try {
        const user = await findUserByUsername(username);
        if (!user) return res.status(404).json({
            success: false,
            message: "Unauthorized - User not found"
        });

        // Include the current room from the in-memory room store
        const { password, ...safeUser } = user;
        req.user = { ...safeUser, currentRoomId: getCurrentRoomId(username) };
        next();
    } catch (error) {
        next(error);
    }
};
