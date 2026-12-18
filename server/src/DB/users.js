import bcrypt from 'bcryptjs';
import { ENV } from '../lib/env.js';

// Temporary in-memory user store
// Seed passwords are properly hashed so bcrypt.compare works
export const users = [
    {
        username: "Rudra",
        email: "rudra@example.com",
        password: bcrypt.hashSync("Rudra@123", 10),
        avatar: null,
        bio: "Music enthusiast",
        currentRoomId: null,
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        username: "Alex",
        email: "alex@example.com",
        password: bcrypt.hashSync("Alex@123", 10),
        avatar: null,
        bio: "",
        currentRoomId: null,
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {   
        username: "sonicuser",
        email: "sonicuser@example.com",
        password: bcrypt.hashSync("Sonic@123", 10),
        avatar: null,
        bio: "Love discovering music",
        currentRoomId: null,
        createdAt: new Date(),
        updatedAt: new Date()
    },
    // Demo accounts for local room testing
    ...(ENV.NODE_ENV === "production" ? [] : [
        {
            username: "user1",
            email: "user1@example.test",
            password: "$2a$10$Bg9vG0/X7rU.MrvyTD4tou.yHn1/LgmN1u7E.QBo5ZBnmRCbKsZhG",
            avatar: null,
            bio: "",
            currentRoomId: null,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            username: "user2",
            email: "user2@example.test",
            password: "$2a$10$KZy/.q/Xc/17u5Xy5/rxy.nPIq/wFFfh8N1SPfUHh0PdbQhVSrWPu",
            avatar: null,
            bio: "",
            currentRoomId: null,
            createdAt: new Date(),
            updatedAt: new Date()
        }
    ])
];
