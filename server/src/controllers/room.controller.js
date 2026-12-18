// temporary data
import { rooms } from '../DB/rooms.js';
import { users } from '../DB/users.js';
import { availableTracks } from '../DB/tracks.js';
import { removeRoomParticipant } from '../services/room.service.js';
import bcrypt from 'bcryptjs';  // for password hashing

// ---------------------- Create Room ----------------

export const createRoom = async (req, res) => {  
    const reqRoom = {
        "roomId" : req.body.roomId ? req.body.roomId.trim().replace(/\s+/g, '') : '',  // roomId is actually unique identifier
        "roomName" : req.body.roomId ? req.body.roomId.trim() : '',
        "description" : req.body.description || '',
        "hostUsername": req.user.username,
        "isPrivate" : Boolean(req.body.isPrivate),
        "password" : req.body.password,
        "maxParticipants" : req.body.maxParticipants ?? 20
    };
    
    // Hash password if private
    const hashedPassword = reqRoom.isPrivate && reqRoom.password ? await bcrypt.hash(reqRoom.password, 10) : null;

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
    
    const newRoom = {
        ...reqRoom,
        password: hashedPassword,
        status: "active",
        participants: [
            {
                username: reqRoom.hostUsername,
                role: "host",
                joinedAt: new Date()
            }
        ],
        playback: {
            currentSongId: null,
            isPlaying: false,
            currentTime: 0,
            updatedAt: null,
            updatedBy: null
        },
        queue: [],
        createdAt: new Date(),
        updatedAt: new Date()
    };

    // Update user details in users array
    const userInDB = users.find(elem => elem.username === reqRoom.hostUsername);
    if (userInDB) {
        userInDB.currentRoomId = newRoom.roomId;
        userInDB.updatedAt = new Date();
    }
    req.user.currentRoomId = newRoom.roomId;
    req.user.updatedAt = new Date();

    // Do not return the password
    const { password, ...roomResponse } = newRoom;

    // temporary, else add into DB
    rooms.push(newRoom);  
    
    return res.status(201).json({
        success: true,
        code: "ROOM_CREATED",
        message: "Room created successfully",
        room: roomResponse
    });
};

// ---------------------- Get Public Rooms ----------------

export const getPublicRooms = (req, res) => {
    const publicRooms = rooms
        .filter(room => !room.isPrivate && room.status === "active")
        .map(room => ({
            roomId: room.roomId,
            roomName: room.roomName || room.roomId,
            description: room.description || '',
            hostUsername: room.hostUsername,
            currentParticipants: room.participants ? room.participants.length : 0,
            maxParticipants: room.maxParticipants || 20
        }));

    return res.status(200).json({
        success: true,
        rooms: publicRooms
    });
};

// ---------------------- Join Room ----------------

export const joinRoom = async (req, res) => {  
    // validation for participants count and password is already done in validator
    const reqRoom = {
        "username" : req.user.username,   
        "password" : req.body.password,
    };
    reqRoom.roomId = req.params.roomId ? req.params.roomId.trim().replace(/\s+/g, '') : '';
        
    // Check whether the room exists
    const room = rooms.find(elem => elem.roomId === reqRoom.roomId);
    
    if (!room) {
        return res.status(404).json({
            success: false,
            code: "ROOM_NOT_FOUND",
            message: "Room does not exist with this roomId",
        });
    }
    
    // check for already existing user in this room
    for(const user of room.participants){
        if(user.username === reqRoom.username){
            return res.status(200).json({
                success: true,
                code: "USER_ALREADY_IN_ROOM",
                message: "The user is already in the room",
                roomId: reqRoom.roomId
            });        
        }
    }
    
    if(room.isPrivate){
        if (!reqRoom.password || !room.password) {
            return res.status(401).json({
                success: false,
                code: "UNAUTHORIZED",
                message: "Password is required for private room",
            });
        }

        const isMatch = await bcrypt.compare(reqRoom.password, room.password);
        
        if(!isMatch){
            return res.status(401).json({
                success: false,
                code: "UNAUTHORIZED",
                message: "Invalid Password"  // we should not send these messages, but this is for demo
            });
        }
    }
    
    // Check again in case membership changed while validating the password
    if (!rooms.includes(room)) {
        return res.status(404).json({ success: false, message: "Room does not exist." });
    }
    if (room.participants.some(user => user.username === reqRoom.username)) {
        return res.status(200).json({ success: true, code: "USER_ALREADY_IN_ROOM", roomId: room.roomId });
    }

    // check for participants size
    if(room.participants.length >= room.maxParticipants){
        return res.status(409).json({
            success: false,
            code: "INVALID_REQUEST",
            message: "The room is full already",
        });
    }
    
    // Add participant to this room
    const newUser = {
        username: reqRoom.username,
        role: "member",
        joinedAt: new Date()
    };
    
    // temporary, else add into DB
    room.participants.push(newUser);
    room.updatedAt = new Date();
    
    // Update user details in users array
    const userInDB = users.find(elem => elem.username === reqRoom.username);
    if (userInDB) {
        userInDB.currentRoomId = room.roomId;
        userInDB.updatedAt = new Date();
    }

    req.user.currentRoomId = room.roomId;
    req.user.updatedAt = new Date();
    req.app.locals.publishRoom?.(room.roomId);

    return res.status(200).json({
        success: true,
        code: "JOINED_ROOM",
        message: "Room joined successfully",
        roomId: reqRoom.roomId 
    });
};
    
// ---------------------- Get Room ----------------
    
export const getRoom = (req, res) => {
    const roomId = req.params.roomId ? req.params.roomId.trim().replace(/\s+/g, '') : '';
    
    const room = rooms.find(elem => elem.roomId === roomId);
    
    if (!room) {
        return res.status(404).json({
            success: false,
            code: "ROOM_NOT_FOUND",
            message: "Room does not exist"
        });
    }
    
    const username = req.user.username;   // taking from middleware
    
    const isMember = room.participants.some(participant => participant.username === username);
    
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

export const leaveRoom = (req, res) => {
    const roomId = req.params.roomId ? req.params.roomId.trim().replace(/\s+/g, '') : '';
    const room = rooms.find(room => room.roomId === roomId);

    if (!room) {
        return res.status(404).json({
            success: false,
            message: "ROOM_DOES_NOT_EXISTS"
        });
    }

    if (!removeRoomParticipant(room, req.user.username)) {
        return res.status(400).json({
            success: false,
            code: "USER_NOT_IN_ROOM",
            message: "USER_DOES_NOT_EXIST_IN_THIS_ROOM"
        });
    }

    req.app.locals.publishRoom?.(roomId);

    return res.status(200).json({
        success: true,
        message: "USER_LEFT_THE_ROOM_SUCCESSFULLY"
    });
};

// ---------------------- Delete Room ----------------

export const deleteRoom = (req, res) => {
    const user = req.user;
    const { roomId } = req.params;

    if(user.currentRoomId !== roomId){
        return res.status(400).json({
            success: false,
            message: "USER_IS_NOT_IN_ROOM"
        });
    }
    
    const room = rooms.find(room => room.roomId === roomId);
    
    if(!room){
        return res.status(400).json({
            success: false,
            message: "ROOM_DOES_NOT_EXISTS"
        });    
    }
    
    if(room.hostUsername !== user.username){
        return res.status(400).json({
            success: false,
            message: "ONLY_HOST_CAN_DELETE_A_ROOM"
        });    
    }
    
    // UPDATE user details
    for (const participant of room.participants) {
        const userInDB = users.find(user => user.username === participant.username);

        if (userInDB) {
            userInDB.currentRoomId = null;
            userInDB.updatedAt = new Date();
        }
    }
    
    // DELETE room
    const roomIdx = rooms.findIndex(elem => elem.roomId === roomId);
    rooms.splice(roomIdx, 1);
    req.app.locals.publishRoom?.(roomId);

    return res.status(200).json({
        success: true,
        message: "ROOM_DELETED_SUCCESSFULLY"
    });
};

// ---------------------- Update Room ----------------

export const updateRoom = async (req, res) => {
    const roomId = req.params.roomId.trim().replace(/\s+/g, '');
    const username = req.user.username;

    const roomIdx = rooms.findIndex(room => room.roomId === roomId);
    if (roomIdx === -1) {
        return res.status(404).json({
            success: false,
            code: "ROOM_NOT_FOUND",
            message: "Room does not exist"
        });
    }

    // temporary array for now
    const room = rooms[roomIdx];

    if (room.hostUsername !== username) {
        return res.status(403).json({
            success: false,
            code: "HOST_ACCESS_REQUIRED",
            message: "Only the host can update this room"
        });
    }

    const { description, isPrivate, password, maxParticipants} = req.body;

    if (maxParticipants !== undefined && maxParticipants < room.participants.length) {
        return res.status(400).json({
            success: false,
            code: "INVALID_PARTICIPANT_LIMIT",
            message: "Maximum participants cannot be less than current participants"
        });
    }

    let updatedPassword = room.password;

    if (isPrivate !== undefined) {
        if (isPrivate === false) updatedPassword = null;
        else if (isPrivate === true && !room.isPrivate) {
            if (!password || !password.trim()) {
                return res.status(400).json({
                    success: false,
                    code: "PASSWORD_REQUIRED",
                    message: "Password is required for private rooms"
                });
            }
            updatedPassword = await bcrypt.hash(password, 10);
        }

        else if (isPrivate === true && room.isPrivate && password !== undefined) {
            if (!password.trim()) {
                return res.status(400).json({
                    success: false,
                    code: "INVALID_PASSWORD",
                    message: "Password cannot be empty"
                });
            }
            updatedPassword = await bcrypt.hash(password, 10);
        }
    }

    if (description !== undefined) room.description = description;
    if (isPrivate !== undefined) {
        room.isPrivate = isPrivate;
        room.password = updatedPassword;
    }
    else if (password !== undefined && room.isPrivate) {
        if (!password.trim()) {
            return res.status(400).json({
                success: false,
                code: "INVALID_PASSWORD",
                message: "Password cannot be empty"
            });
        }
        room.password = await bcrypt.hash(password, 10);
    }

    if (maxParticipants !== undefined) room.maxParticipants = maxParticipants;

    room.updatedAt = new Date();

    req.app.locals.publishRoom?.(roomId);

    // Remove password from response
    const { password: _, ...roomResponse } = room;
    
    return res.status(200).json({
        success: true,
        code: "ROOM_UPDATED",
        message: "Room updated successfully",
        room: roomResponse
    });
};

// ---------------------- Update Room Queue ----------------

export const updateRoomQueue = (req, res) => {
    const roomId = req.params.roomId ? req.params.roomId.trim().replace(/\s+/g, '') : '';
    const username = req.user.username;

    const room = rooms.find(r => r.roomId === roomId);
    if (!room) {
        return res.status(404).json({
            success: false,
            code: "ROOM_NOT_FOUND",
            message: "Room does not exist"
        });
    }

    const isMember = room.participants.some(p => p.username === username);
    if (!isMember) {
        return res.status(403).json({
            success: false,
            code: "ROOM_ACCESS_DENIED",
            message: "You must be a member of this room to modify the queue"
        });
    }

    if (!Array.isArray(room.queue)) {
        room.queue = [];
    }

    const { queue, action, track, trackId } = req.body;
    const findTrack = (id) => availableTracks.find(item => item.trackId === id);

    if (Array.isArray(queue)) {
        room.queue = [...new Set(queue.map(item => findTrack(item?.trackId || item?.id)).filter(Boolean))];
    } else if (action === "add" && track) {
        const selectedTrack = findTrack(track.trackId || track.id);
        if (!selectedTrack) {
            return res.status(400).json({ success: false, message: "Track is unavailable." });
        }
        if (!room.queue.some(item => (item.trackId || item.id) === selectedTrack.trackId)) {
            room.queue.push(selectedTrack);
        }
    } else if (action === "remove") {
        const targetId = trackId || (track && (track.trackId || track.id));
        room.queue = room.queue.filter(item => (item.trackId || item.id) !== targetId);
    } else if (action === "clear") {
        room.queue = [];
    }

    room.updatedAt = new Date();
    req.app.locals.publishRoom?.(roomId);

    const { password: _, ...roomResponse } = room;

    return res.status(200).json({
        success: true,
        code: "QUEUE_UPDATED",
        message: "Room queue updated successfully",
        queue: room.queue,
        room: roomResponse
    });
};
