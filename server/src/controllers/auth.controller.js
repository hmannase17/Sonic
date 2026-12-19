import { createUser, findUserForLogin } from '../DB/userStore.js';
import { generateToken } from '../lib/utils.js';
import bcrypt from 'bcryptjs';
import { ENV } from '../lib/env.js';

export const login = async (req, res, next) => {
    const { username, email, password } = req.body;  // both contains same value

    const identifier = username || email;
    let user;
    try {
        user = await findUserForLogin(identifier);
        const isMatch = user && await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid username/email or password"
            });
        }

        // Generate JWT and set cookie
        generateToken(user.username, res);
    } catch (error) {
        return next(error);
    }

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

    let newUser;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        newUser = await createUser({ username, email, password: hashedPassword });
        if (!newUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        // Generate JWT and set cookie
        generateToken(newUser.username, res);
    } catch (error) {
        return next(error);
    }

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