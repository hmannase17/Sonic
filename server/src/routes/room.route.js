import express from 'express';

import {
    validateCreateRoom,
    validateJoinRoom,
    validateGetRoom,
    // validateLeaveRoom,
    // validateUpdateRoom,
    // validateDeleteRoom
} from '../validators/room.validator.js';

import {
    createRoom,
    joinRoom,
    getRoom,
    // leaveRoom,
    // updateRoom,
    // deleteRoom
} from '../controllers/room.controller.js';

const router = express.Router();

router.post('/', validateCreateRoom, createRoom);
router.post('/:roomId/join', validateJoinRoom, joinRoom);
router.get('/:roomId', validateGetRoom, getRoom);
// router.post('/:roomId/leave', validateLeaveRoom, leaveRoom);
// router.patch('/:roomId', validateUpdateRoom, updateRoom);
// router.delete('/:roomId', validateDeleteRoom, deleteRoom);

export default router;
