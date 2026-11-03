// temporary data
import { rooms } from '../DB/rooms.js';
import bcrypt from 'bcryptjs';  // for password hashing

// ---------------------- Create Room ----------------

export const createRoom = (req, res) => {  
    const reqRoom = {
        "roomId" :  req.body.roomId.trim().replace(/\s+/g, ''),  // roomId is actually unique identifier
        "description" : req.body.description,
        "hostId" : req.body.hostId,
        "isPrivate" : req.body.isPrivate,
        "password" : req.body.password,
        "maxParticipants" : req.body.maxParticipants
    }
    
    //  Request -- 
    // {
    //     "roomId": "Weekend Music",
    //     "description": "Let's listen together",
    //     "hostId": "USER123",
    //     "isPrivate": false,
    //     "password": null,
    //     "maxParticipants": 10
    // }
    
    // Check whether the room already exists
    const room = rooms.find(elem => elem.roomId === reqRoom.roomId);
    
    if (room) {
        return res.status(409).json({
            success: false,
            code: "ROOM_ALREADY_EXISTS",
            message: "You already have a room with this roomId",
            roomId: room.roomId
        });
    }
    
    // We'll construct the new room here.
    
    // add async here later
    const hashedPassword = req.body.isPrivate ? bcrypt.hashSync(req.body.password, 10) : null;
    
    const newRoom = {
        ...reqRoom,
        password: hashedPassword,
        status: "active",
        participants: [
            {
                userId: reqRoom.hostId,
                role: "host",
                joinedAt: new Date()
            }
        ],
        queue: [],
        createdAt: new Date(),
        updatedAt: new Date()
    }

    // Do not return the password
    const {password, ...roomResponse} = newRoom;

    // temporary, else add into DB
    rooms.push(newRoom);  
    
    return res.status(201).json({
        success: true,
        code: "ROOM_CREATED",
        message: "Room created successfully",
        room: roomResponse
    });
};

// ---------------------- Join Room ----------------

export const joinRoom = (req, res) => {  
    // validation for participants count and passwrod is already done in validator
    const reqRoom = {
        "roomId" :  req.body.roomId.trim().replace(/\s+/g, ''),  
        "userId" : req.body.userId,   
        "password" : req.body.password,
    }
    
    //  Request -- 
    // {
        //     "roomId": "Weekend Music",
        //     "isPrivate": false,
        //     "password": null,
        // }
        
        // Check whether the room already exists
        const room = rooms.find(elem => elem.roomId === reqRoom.roomId);
        
        if (!room) {
            return res.status(404).json({
                success: false,
                code: "ROOM_NOT_FOUND",
                message: "Room does not exist with this roomId",
            });
        }
        
        if(room.isPrivate){
            const isMatch = bcrypt.compareSync(reqRoom.password, room.password);
            
            if(!isMatch){
                return res.status(401).json({
                    success: false,
                    code: "UNAUTHORIZED",
                    message: "Invalid Password",  // we should not send these messages,but this is for demo
                });
            }
        }
        
        // check for already existing user in this room
        for(const user of room.participants){
            if(user.userId === reqRoom.userId){
                return res.status(409).json({
                    success: false,
                    code: "USER_ALREADY_IN_ROOM",
                    message: "The user is already in the room",
                });        
            }
        }
        
        // check for participants size
        if(room.participants.length >= room.maxParticipants){
            return res.status(409).json({
                success: false,
                code: "INVLAID_REQUEST",
                message: "The room is full already",
            });
        }
        
        // Add participant to this room
        const newUser = {
            userId: reqRoom.userId,
            role: "member",
            joinedAt: new Date()
        }
        
        // temporary, else add into DB
        room.participants.push(newUser);
        room.updatedAt = new Date();
        
        return res.status(200).json({
            success: true,
            code: "JOINED_ROOM",
            message: "Room joined successfully",
            roomId: reqRoom.roomId 
        });
};
    
// ---------------------- Get Room ----------------
    
export const getRoom = (req, res) => {
    const roomId = req.params.roomId.trim().replace(/\s+/g, '');

    const room = rooms.find(elem => elem.roomId === roomId);
    
    if (!room) {
        return res.status(404).json({
            success: false,
            code: "ROOM_NOT_FOUND",
            message: "Room does not exist"
        });
    }
    
    // Temporary: userId comes from request body/query.
    // Later, get it from req.user.userId using JWT.
    
    const userId = req.body.userId;
    
    const isMember = room.participants.some(participant => participant.userId === userId);
    
    if (!isMember) {
        return res.status(403).json({
            success: false,
            code: "ROOM_ACCESS_DENIED",
            message: "You are not a member of this room"
        });
    }
    
    const { password, ...roomResponse } = room;
    
    return res.status(200).json({
        success: true,
        code: "ROOM_FETCHED",
        room: roomResponse
    });
};

// ---------------------- Leave Room ----------------


