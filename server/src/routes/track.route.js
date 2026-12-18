import express from 'express';
import { getTracks, getTrackById } from '../controllers/track.controller.js';
import { validateGetTrackById } from '../validators/track.validator.js';

const router = express.Router();

router.get('/', getTracks);
router.get('/:trackId', validateGetTrackById, getTrackById);

export default router;
