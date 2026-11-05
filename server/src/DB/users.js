import bcrypt from 'bcryptjs';

// Temporary in-memory user store
// Seed passwords are properly hashed so bcrypt.compareSync works
export const users = [
    {
        username: "Rudra",
        email: "rudra@example.com",
        password: bcrypt.hashSync("Rudra@123", 10),
        avatar: null,
        bio: "Music enthusiast",
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        username: "Alex",
        email: "alex@example.com",
        password: bcrypt.hashSync("Alex@123", 10),
        avatar: null,
        bio: "",
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {   
        username: "sonicuser",
        email: "sonicuser@example.com",
        password: bcrypt.hashSync("Sonic@123", 10),
        avatar: null,
        bio: "Love discovering music",
        createdAt: new Date(),
        updatedAt: new Date()
    }
];
