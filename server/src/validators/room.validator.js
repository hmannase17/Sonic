export const validateCreateRoom = (req, res, next) => {
    const { roomId, description, isPrivate, password, maxParticipants} = req.body;
    const hostUsername = req.user?.username || req.body.hostUsername;

    if (!roomId || typeof roomId !== 'string' || !roomId.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Valid room roomId is required'
        });
    }

    if (!hostUsername || typeof hostUsername !== "string") {
        return res.status(400).json({
            success: false,
            message: 'Valid host ID is required'
        });
    }

    if (typeof isPrivate !== 'boolean') {
        return res.status(400).json({
            success: false,
            message: 'isPrivate must be a boolean'
        });
    }

    if (isPrivate && (typeof password !== 'string' || !password.trim())) {
        return res.status(400).json({
            success: false,
            message: 'Password is required for private rooms'
        });
    }

    if (maxParticipants !== undefined && (!Number.isInteger(maxParticipants) || maxParticipants <= 0)) {
        return res.status(400).json({
            success: false,
            message: 'maxParticipants must be a positive integer'
        });
    }

    if (description !== undefined && typeof description !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Description must be a string'
        });
    }

    next();   // calls the next controller
};

export const validateJoinRoom = (req, res, next) => {
    const roomId = req.params.roomId || req.body.roomId;
    const userId = req.user?.username || req.body.userId;
    const { password } = req.body;

    if (!userId || typeof userId !== 'string' || !userId.trim()) {
        return res.status(400).json({
            success: false,
            code: 'INVALID_USER_ID',
            message: 'Valid user ID is required'
        });
    }

    if (!roomId || typeof roomId !== 'string' || !roomId.trim().replace(/\s+/g, '')) {
        return res.status(400).json({
            success: false,
            code: 'INVALID_ROOM_ID',
            message: 'Valid room ID is required'
        });
    }

    // Validate password if provided as a non-empty string
    if (password !== undefined && password !== null && password !== '' && typeof password !== 'string') {
        return res.status(400).json({
            success: false,
            code: 'INVALID_PASSWORD',
            message: 'Password must be a string'
        });
    }

    next();
};

export const validateGetRoom = (req, res, next) => {
    const { roomId } = req.params;

    if ( !roomId || typeof roomId !== 'string' || !roomId.trim()) {
        return res.status(400).json({
            success: false,
            code: 'INVALID_ROOM_ID',
            message: 'Valid room ID is required'
        });
    }

    next();
};

export const validateLeaveRoom = (req, res, next) => {
    const { roomId } = req.params;

    if (!roomId || typeof roomId !== 'string' || !roomId.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Valid room ID is required'
        });
    }

    next();
};

export const validateDeleteRoom = (req, res, next) => {
    const { roomId } = req.params;
    
    if (!roomId || typeof roomId !== 'string' || !roomId.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Valid room ID is required'
        });
    }

    next();
};

export const validateUpdateRoom = (req, res, next) => {
    const allowedFields = ["description","isPrivate","password","maxParticipants"];
    const body = req.body;

    // Check for empty request body
    if (!body || Object.keys(body).length === 0) {
        return res.status(400).json({
            success: false,
            code: "EMPTY_UPDATE",
            message: "Provide at least one field to update"
        });
    }

    // Reject unknown fields
    const invalidFields = Object.keys(body).filter(field => !allowedFields.includes(field));
    if (invalidFields.length > 0) {
        return res.status(400).json({
            success: false,
            code: "INVALID_FIELDS",
            message: `These fields cannot be updated: ${invalidFields.join(", ")}`
        });
    }

    const { description, isPrivate, password, maxParticipants } = body;

    if (description !== undefined && (typeof description !== "string" || description.length > 200)) {
        return res.status(400).json({
            success: false,
            code: "INVALID_DESCRIPTION",
            message: "Description must be a string with at most 200 characters"
        });
    }

    if (isPrivate !== undefined && typeof isPrivate !== "boolean") {
        return res.status(400).json({
            success: false,
            code: "INVALID_PRIVACY",
            message: "isPrivate must be a boolean"
        });
    }

    if (password !== undefined && (typeof password !== "string" || password.trim().length === 0 || password.length > 100)) {
        return res.status(400).json({
            success: false,
            code: "INVALID_PASSWORD",
            message: "Password must be a non-empty string of at most 100 characters"
        });
    }

    if (maxParticipants !== undefined && (!Number.isInteger(maxParticipants) || maxParticipants < 1 || maxParticipants > 50)) {
        return res.status(400).json({
            success: false,
            code: "INVALID_PARTICIPANT_LIMIT",
            message: "maxParticipants must be an integer between 1 and 50"
        });
    }

    next();
};

export const validateUpdateQueue = (req, res, next) => {
    const { roomId } = req.params;
    const { queue, action, track, trackId } = req.body;

    if (!roomId || typeof roomId !== 'string' || !roomId.trim()) {
        return res.status(400).json({
            success: false,
            code: 'INVALID_ROOM_ID',
            message: 'Valid room ID is required'
        });
    }

    if (queue !== undefined && !Array.isArray(queue)) {
        return res.status(400).json({
            success: false,
            code: 'INVALID_QUEUE',
            message: 'Queue must be an array of tracks'
        });
    }

    if (action !== undefined) {
        if (!['add', 'remove', 'clear'].includes(action)) {
            return res.status(400).json({
                success: false,
                code: 'INVALID_QUEUE_ACTION',
                message: 'Action must be one of: add, remove, clear'
            });
        }

        if (action === 'add' && (!track || typeof track !== 'object')) {
            return res.status(400).json({
                success: false,
                code: 'INVALID_TRACK',
                message: 'Track object is required when adding to queue'
            });
        }

        if (action === 'remove' && !trackId && (!track || (!track.id && !track.trackId))) {
            return res.status(400).json({
                success: false,
                code: 'INVALID_TRACK_ID',
                message: 'Track ID is required when removing from queue'
            });
        }
    }

    if (queue === undefined && action === undefined) {
        return res.status(400).json({
            success: false,
            code: 'EMPTY_QUEUE_PAYLOAD',
            message: 'Provide queue array or a valid queue action (add, remove, clear)'
        });
    }

    next();
};