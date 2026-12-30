import { send } from '../../utils/asyncHandler.js';
import { getUserAchievements } from './achievement.service.js';
export async function listAchievements(req, res) {
  send(res, await getUserAchievements(req.user.id));
}
