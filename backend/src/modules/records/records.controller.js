import mongoose from 'mongoose';
import { Category, Topic } from '../../models/content.model.js';
import {
  UserProgress,
  Roadmap,
  StudyPlan,
  StudySession,
  Note,
  Revision,
} from '../../models/records.model.js';
import { send } from '../../utils/asyncHandler.js';
import { checkDailyBadges } from '../achievements/achievement.service.js';
const validId = (id) => mongoose.isValidObjectId(id);
export const listRecords =
  (Model, sort = { updatedAt: -1 }) =>
  async (req, res) => {
    const query = { user: req.user.id };
    if (req.query.status) query.status = req.query.status;
    if (req.query.from || req.query.to)
      query.date = {
        ...(req.query.from ? { $gte: new Date(req.query.from) } : {}),
        ...(req.query.to ? { $lte: new Date(req.query.to) } : {}),
      };
    send(
      res,
      await Model.find(query)
        .sort(sort)
        .limit(Math.min(Number(req.query.limit) || 200, 500)),
    );
  };
export const createRecord = (Model, fields) => async (req, res) => {
  const data = Object.fromEntries(
    fields.filter((k) => req.body[k] !== undefined).map((k) => [k, req.body[k]]),
  );
  const item = await Model.create({ ...data, user: req.user.id });
  const unlocked =
    Model === StudySession ? await checkDailyBadges(req.user.id, item.completedAt) : [];
  send(res, item, 'Created.', 201, unlocked.length ? { unlockedBadges: unlocked } : undefined);
};
export const updateRecord = (Model, fields) => async (req, res) => {
  if (!validId(req.params.id))
    return res.status(400).json({ success: false, message: 'Invalid record id.' });
  const item = await Model.findOne({ _id: req.params.id, user: req.user.id });
  if (!item) return res.status(404).json({ success: false, message: 'Record not found.' });
  for (const key of fields) if (req.body[key] !== undefined) item[key] = req.body[key];
  await item.save();
  const unlocked =
    Model === StudyPlan && item.completed ? await checkDailyBadges(req.user.id, item.date) : [];
  send(res, item, 'Updated.', 200, unlocked.length ? { unlockedBadges: unlocked } : undefined);
};
export const deleteRecord = (Model) => async (req, res) => {
  if (!validId(req.params.id))
    return res.status(400).json({ success: false, message: 'Invalid record id.' });
  const item = await Model.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!item) return res.status(404).json({ success: false, message: 'Record not found.' });
  send(res, null, 'Deleted.');
};
export async function listCategories(_req, res) {
  send(res, await Category.find().sort({ order: 1, name: 1 }));
}
export async function listTopics(req, res) {
  const q = {};
  if (req.query.category) q.category = req.query.category;
  if (req.query.search) q.title = { $regex: String(req.query.search), $options: 'i' };
  send(res, await Topic.find(q).populate('category', 'name slug').limit(300));
}
export async function getTopic(req, res) {
  if (!validId(req.params.id))
    return res.status(400).json({ success: false, message: 'Invalid topic id.' });
  const topic = await Topic.findById(req.params.id).populate('category', 'name slug');
  if (!topic) return res.status(404).json({ success: false, message: 'Topic not found.' });
  send(res, topic);
}
export async function dashboard(req, res) {
  const user = req.user.id;
  const [progress, sessions, plans, notes, revisions, sessionTotals] = await Promise.all([
    UserProgress.find({ user }),
    StudySession.find({ user }).sort({ completedAt: -1 }).limit(5),
    StudyPlan.find({
      user,
      date: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lt: new Date(new Date().setHours(24, 0, 0, 0)),
      },
    }).sort({ date: 1 }),
    Note.find({ user }).sort({ updatedAt: -1 }).limit(4),
    Revision.find({
      user,
      dueDate: { $lte: new Date(new Date().setHours(23, 59, 59, 999)) },
      completedAt: null,
    })
      .sort({ dueDate: 1 })
      .limit(5),
    StudySession.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(user) } },
      { $group: { _id: null, totalMinutes: { $sum: '$durationMinutes' } } },
    ]),
  ]);
  const completed = progress.filter((x) => x.status === 'completed').length;
  send(res, {
    stats: {
      totalTopics: progress.length,
      completed,
      inProgress: progress.filter((x) => x.status === 'in-progress').length,
      pending: progress.filter((x) => x.status === 'not-started').length,
      completion: progress.length ? Math.round((completed / progress.length) * 100) : 0,
      totalMinutes: sessionTotals[0]?.totalMinutes || 0,
    },
    sessions,
    plans,
    notes,
    revisions,
  });
}
export async function analytics(req, res) {
  const user = req.user.id;
  const [sessions, progress] = await Promise.all([
    StudySession.find({ user }).sort({ completedAt: 1 }).limit(1000),
    UserProgress.find({ user }),
  ]);
  send(res, { sessions, progress });
}
export async function exportData(req, res) {
  const user = req.user.id;
  const [progress, roadmaps, plans, sessions, notes, revisions] = await Promise.all([
    UserProgress.find({ user }),
    Roadmap.find({ user }),
    StudyPlan.find({ user }),
    StudySession.find({ user }),
    Note.find({ user }),
    Revision.find({ user }),
  ]);
  res.setHeader('Content-Disposition', 'attachment; filename="devtrack-export.json"');
  res.json({ exportedAt: new Date(), progress, roadmaps, plans, sessions, notes, revisions });
}
