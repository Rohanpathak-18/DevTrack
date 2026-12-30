import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  UserProgress,
  Roadmap,
  StudyPlan,
  StudySession,
  Note,
  Revision,
} from '../../models/records.model.js';
import {
  listRecords,
  createRecord,
  updateRecord,
  deleteRecord,
  listCategories,
  listTopics,
  getTopic,
  dashboard,
  analytics,
  exportData,
} from './records.controller.js';
const router = Router();
function crud(path, Model, fields, sort) {
  router.get(`/${path}`, asyncHandler(listRecords(Model, sort)));
  router.post(`/${path}`, asyncHandler(createRecord(Model, fields)));
  router.patch(`/${path}/:id`, asyncHandler(updateRecord(Model, fields)));
  router.delete(`/${path}/:id`, asyncHandler(deleteRecord(Model)));
}
router.get('/categories', asyncHandler(listCategories));
router.get('/topics', asyncHandler(listTopics));
router.get('/topics/:id', asyncHandler(getTopic));
crud('progress', UserProgress, [
  'topic',
  'title',
  'category',
  'description',
  'status',
  'priority',
  'dueDate',
  'estimatedMinutes',
  'minutesSpent',
  'completedAt',
]);
crud('roadmaps', Roadmap, ['title', 'description', 'targetDate', 'items']);
crud(
  'plans',
  StudyPlan,
  ['title', 'topic', 'date', 'startTime', 'durationMinutes', 'priority', 'completed'],
  { date: 1 },
);
crud('sessions', StudySession, ['topic', 'title', 'durationMinutes', 'type', 'completedAt']);
crud('notes', Note, ['title', 'content', 'topic', 'category', 'favorite']);
crud('revisions', Revision, ['title', 'topic', 'dueDate', 'intervalDays', 'completedAt'], {
  dueDate: 1,
});
router.get('/dashboard', asyncHandler(dashboard));
router.get('/analytics', asyncHandler(analytics));
router.get('/export', asyncHandler(exportData));
export default router;
