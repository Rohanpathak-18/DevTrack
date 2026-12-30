import mongoose from 'mongoose';
import { StudyPlan, StudySession } from '../../models/records.model.js';
import { Achievement, UserAchievement } from '../../models/achievement.model.js';

export const dailyBadgeCatalog = [
  {
    key: 'daily-plan-finished',
    title: 'Day, Well Done',
    description: 'Completed every study task on your daily plan.',
    icon: 'calendar-check',
    accent: 'sage',
  },
  {
    key: 'one-hour-study',
    title: 'Hour of Focus',
    description: 'Studied for more than 60 minutes in one day.',
    icon: 'hourglass',
    accent: 'amber',
  },
];

async function unlock(userId, definition, qualifyingDate) {
  const achievement = await Achievement.findOneAndUpdate(
    { key: definition.key },
    { $set: definition },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  const result = await UserAchievement.updateOne(
    { user: userId, achievement: achievement._id },
    { $setOnInsert: { user: userId, achievement: achievement._id, qualifyingDate } },
    { upsert: true },
  );
  return result.upsertedCount ? achievement : null;
}

export async function checkDailyBadges(userId, date = new Date()) {
  const owner = new mongoose.Types.ObjectId(userId);
  const qualifyingDate = new Date(date);
  qualifyingDate.setUTCHours(0, 0, 0, 0);
  const nextDate = new Date(qualifyingDate);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  const [tasks, sessionTotal] = await Promise.all([
    StudyPlan.find({ user: owner, date: { $gte: qualifyingDate, $lt: nextDate } }).select(
      'completed',
    ),
    StudySession.aggregate([
      { $match: { user: owner, completedAt: { $gte: qualifyingDate, $lt: nextDate } } },
      { $group: { _id: null, minutes: { $sum: '$durationMinutes' } } },
    ]),
  ]);
  const earned = [];
  if (tasks.length > 0 && tasks.every((task) => task.completed)) {
    const badge = await unlock(userId, dailyBadgeCatalog[0], qualifyingDate);
    if (badge) earned.push(badge);
  }
  if ((sessionTotal[0]?.minutes || 0) > 60) {
    const badge = await unlock(userId, dailyBadgeCatalog[1], qualifyingDate);
    if (badge) earned.push(badge);
  }
  return earned;
}

export async function getUserAchievements(userId) {
  await checkDailyBadges(userId, new Date());
  await Promise.all(
    dailyBadgeCatalog.map((definition) =>
      Achievement.findOneAndUpdate(
        { key: definition.key },
        { $set: definition },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      ),
    ),
  );
  const [catalog, unlocked] = await Promise.all([
    Achievement.find({ key: { $in: dailyBadgeCatalog.map((badge) => badge.key) } }).sort({
      createdAt: 1,
    }),
    UserAchievement.find({ user: userId }).populate('achievement'),
  ]);
  const byAchievement = new Map(unlocked.map((record) => [record.achievement.key, record]));
  return catalog.map((achievement) => {
    const record = byAchievement.get(achievement.key);
    return {
      ...achievement.toObject(),
      unlocked: Boolean(record),
      unlockedAt: record?.unlockedAt || null,
      qualifyingDate: record?.qualifyingDate || null,
    };
  });
}
