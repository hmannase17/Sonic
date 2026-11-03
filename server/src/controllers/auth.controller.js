import { users } from '../DB/users.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const login = (req, res) => {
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
    
    const isMatch = bcrypt.compareSync(password, user.password);  // make this async later
    
    if(!isMatch){
        return res.status(401).json({
            success: false,
            message: "Invalid username/email or password"
        })    
    }

    // Generate JWT

    // Set cookie

    
    return res.status(200).json({
        success: true,
        message: "User logged in successfully",
        user: {
            username: user.username,
            email: user.email
        }
    });
};

export const signup = (req, res) => {
    const { username, email, password } = req.body;  // both contains same value

    const user = users.find(elem =>
        elem.username === username || elem.email === email
    );

    if(user){
        return res.status(409).json({
            success: false,
            message: "User already exists"
        })
    }

    const hashedPassword = bcrypt.hashSync(password, 10);  // make this async later
    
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


    // Generate JWT

    // Set cookie

    
    return res.status(201).json({
        success: true,
        message: "User signed up successfully",
        user: {
            username: newUser.username,
            email: newUser.email
        }
    });
};