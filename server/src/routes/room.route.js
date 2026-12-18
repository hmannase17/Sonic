import express from 'express';
import { authenticateUser } from '../middlewares/auth.middleware.js';

import {
    validateCreateRoom,
    validateJoinRoom,
    validateGetRoom,
    validateLeaveRoom,
    validateDeleteRoom,
    validateUpdateRoom,
    validateUpdateQueue
} from '../validators/room.validator.js';

import {
    createRoom,
    joinRoom,
    getPublicRooms,
    getRoom,
    leaveRoom,
    deleteRoom,
    updateRoom,
    updateRoomQueue
} from '../controllers/room.controller.js';

const router = express.Router();

router.use(authenticateUser);

router.post('/', validateCreateRoom, createRoom);
router.get('/public', getPublicRooms);
router.post('/:roomId/join', validateJoinRoom, joinRoom);
router.get('/:roomId', validateGetRoom, getRoom);
router.post('/:roomId/leave', validateLeaveRoom, leaveRoom);
router.delete('/:roomId/delete', validateDeleteRoom, deleteRoom);
router.patch('/:roomId/update', validateUpdateRoom, updateRoom);
router.patch('/:roomId/queue', validateUpdateQueue, updateRoomQueue);

export default router;
