import jwt from 'jsonwebtoken';
import { ENV } from '../lib/env.js';

export const generateToken = (username, res) => {
    const SECRET_KEY = ENV.JWT_SECRET;

    const token = jwt.sign({username}, SECRET_KEY, {
        expiresIn: "7d",
    });

    const days = 7;
    // name, value, options
    res.cookie("jwt", token, {
        maxAge: days*24*60*60*1000,   // in ms
        httpOnly: true,  // prevents cross-site XSS attacks
        sameSite: "lax",  // allows cookie across localhost ports
        secure: ENV.NODE_ENV === "production",
    });

    return token;
};