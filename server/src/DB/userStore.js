import mongoose from 'mongoose';
import { ENV } from '../lib/env.js';
import { users } from './users.js';

const mongoUrl = ENV.MONGO_URL?.trim();

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    avatar: { type: String, default: null },
    bio: { type: String, default: "" },
    isVerified: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false, bufferCommands: false });

const User = mongoose.model('User', userSchema);

export const connectUserStore = async () => {
    if (!mongoUrl) {
        if (ENV.NODE_ENV === "production") throw new Error("MONGO_URL is required in production.");
        console.log("Using the in-memory user store for local development.");
        return;
    }

    try {
        await mongoose.connect(mongoUrl, { serverSelectionTimeoutMS: 5000 });

        // Wait for the unique indexes before accepting signup requests
        await User.init();
        console.log("MongoDB user store connected.");
    } catch (error) {
        await mongoose.disconnect();
        throw new Error("Could not initialize the MongoDB user store (" + error.name + "). Check MONGO_URL and database access.");
    }
};

export const findUserByUsername = async (username) => {
    if (typeof username !== "string" || !username) return null;
    if (mongoUrl) return User.findOne({ username }).select('-_id').lean();
    return users.find(user => user.username === username);
};

export const findUserForLogin = async (identifier) => {
    if (mongoUrl) {
        return User.findOne({ $or: [{ username: identifier }, { email: identifier }] })
            .select('+password -_id')
            .lean();
    }
    return users.find(user => user.username === identifier || user.email === identifier);
};

export const createUser = async ({ username, email, password }) => {
    if (mongoUrl) {
        try {
            return await User.create({ username, email, password });
        } catch (error) {
            if (error.code === 11000) return null;
            throw error;
        }
    }

    // Keep the existing local demo usable without a database
    if (users.some(user => user.username === username || user.email === email)) return null;

    const newUser = {
        username,
        email,
        password,
        avatar: null,
        bio: "",
        isVerified: false,
        createdAt: new Date(),
        updatedAt: new Date()
    };
    users.push(newUser);
    return newUser;
};
