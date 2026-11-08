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
    const {
        roomId,
        description,
        isPrivate,
        password,
        maxParticipants
    } = req.body;

    if (!roomId || typeof roomId !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Valid room ID is required'
        });
    }

    const allowedFields = [
        'roomId',
        'description',
        'isPrivate',
        'password',
        'maxParticipants'
    ];

    const suppliedFields = Object.keys(req.body);

    if (suppliedFields.length === 0) {
        return res.status(400).json({
            success: false,
            message: 'At least one field is required for update'
        });
    }

    const invalidFields = suppliedFields.filter(
        field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid fields supplied',
            invalidFields
        });
    }

    if (
        roomId !== undefined &&
        (typeof roomId !== 'string' || !roomId.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: 'Room roomId must be a non-empty string'
        });
    }

    if (
        description !== undefined &&
        typeof description !== 'string'
    ) {
        return res.status(400).json({
            success: false,
            message: 'Description must be a string'
        });
    }

    if (
        isPrivate !== undefined &&
        typeof isPrivate !== 'boolean'
    ) {
        return res.status(400).json({
            success: false,
            message: 'isPrivate must be a boolean'
        });
    }

    if (
        password !== undefined &&
        typeof password !== 'string'
    ) {
        return res.status(400).json({
            success: false,
            message: 'Password must be a string'
        });
    }

    if (
        maxParticipants !== undefined &&
        (!Number.isInteger(maxParticipants) || maxParticipants <= 0)
    ) {
        return res.status(400).json({
            success: false,
            message: 'maxParticipants must be a positive integer'
        });
    }

    next();
};


