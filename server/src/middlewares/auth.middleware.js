import jwt from 'jsonwebtoken';
import { ENV } from '../lib/env.js';
import { users } from '../DB/users.js';

export const authenticateUser = async (req, res, next) => {
    try{
        const token = req.cookies.jwt;  // cookie-parser is being used here
        if(!token) return res.status(401).json({
            success: false,
            message: "Unauthorized - No token provided"
        })

        // Can add this IP / User or something to blacklist 
        const decoded = jwt.verify(token, ENV.JWT_SECRET);
        if(!decoded) return res.status(401).json({
            success: false,
            message: "Unauthorized - Invalid token"
        })

        const username = decoded.username;   // we generateed this during jwt.sign()
        let user = null;

        // Check for user here
        for(const elem of users){
            if(elem.username === username){
                user = elem;
                break;
            }
        }

        if(!user) return res.status(404).json({
            success: false,
            message: "Unauthorized - User not found"
        })
        
        // remove passwrod from user
        const {password, ...safeUser} = user;
        
        req.user = safeUser;  // this will be used later in next function
        next();
        
    } catch(error){
        console.log("Could not authenticate", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    };
};

