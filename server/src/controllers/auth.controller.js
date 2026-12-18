import { users } from '../DB/users.js';
import { generateToken } from '../lib/utils.js';
import bcrypt from 'bcryptjs';
import { ENV } from '../lib/env.js';

export const login = async (req, res, next) => {
    const { username, email, password } = req.body;  // both contains same value

    const identifier = username || email;
    const user = users.find(elem =>
        elem.username === identifier || elem.email === identifier
    );

    if(!user){
        return res.status(401).json({
            success: false,
            message: "Invalid username/email or password"
        })
    }  
    let isMatch;
    try {
        isMatch = await bcrypt.compare(password, await user.password);
    } catch(error){
        return next(error);
    }
    
    if(!isMatch){
        return res.status(401).json({
            success: false,
            message: "Invalid username/email or password"
        })    
    }

    // Generate JWT and Set cookie
    const token = generateToken(user.username, res);
    
    return res.status(200).json({
        success: true,
        message: "User logged in successfully",
        user: {
            username: user.username,
            email: user.email
        }
    });
};

export const signup = async (req, res, next) => {
    const { username, email, password } = req.body;  // both contains same value

    let hashedPassword;
    try {
        hashedPassword = await bcrypt.hash(password, 10);
    } catch(error){
        return next(error);
    }

    const user = users.find(elem =>
        elem.username === username || elem.email === email
    );

    if(user){
        return res.status(409).json({
            success: false,
            message: "User already exists"
        })
    }

    // add in user array, temporary
    const newUser = {
        username,
        email,
        password: hashedPassword,
        avatar: null,
        bio: "",
        isVerified: false,
        createdAt: new Date(),
        updatedAt: new Date()
    };
    users.push(newUser);

    // Generate JWT and Set cookie
    const token = generateToken(newUser.username, res);

    // Send a Welcome Email to the user, undo this when in production
    // try {
    //     const { sendWelcomeEmail } = await import("../emails/email.handler.js");
    //     await sendWelcomeEmail(newUser.email, newUser.username, ENV.CLIENT_URL)
    // } catch(error){
    //     console.log("I am here");
    //     console.log(error);
    // }
    
    return res.status(201).json({
        success: true,
        message: "User signed up successfully",
        user: {
            username: newUser.username,
            email: newUser.email
        }
    });
};

export const logout = (req, res) => {
    res.cookie("jwt", "", { maxAge: 0 });
    
    res.status(200).json({
        success: true,
        message: "User logged out successfully"
    });
};

export const getCurrentUser = (req, res) => {
    const user = req.user;

    if(!user) return res.status(400).json({
        success: false,
        message: "User information not found"
    });

    res.status(200).json({
        success: true,
        message: "User information is given in user object",
        user: user
    });
};

export const updateProfile = (req, res) => {

};