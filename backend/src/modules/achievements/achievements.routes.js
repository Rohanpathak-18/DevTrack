import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { listAchievements } from './achievements.controller.js';
const router = Router();
router.get('/', asyncHandler(listAchievements));
export default router;
