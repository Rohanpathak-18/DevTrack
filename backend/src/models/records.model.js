import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const opts = { timestamps: true };
const owned = (fields) =>
  new Schema(
    { user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }, ...fields },
    opts,
  );
export const UserProgress = model(
  'UserProgress',
  owned({
    topic: { type: Schema.Types.ObjectId, ref: 'Topic' },
    title: { type: String, required: true },
    category: String,
    description: String,
    status: {
      type: String,
      enum: ['not-started', 'in-progress', 'completed'],
      default: 'not-started',
    },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    dueDate: Date,
    estimatedMinutes: Number,
    minutesSpent: { type: Number, default: 0 },
    completedAt: Date,
  }),
);
export const Roadmap = model(
  'Roadmap',
  owned({
    title: { type: String, required: true },
    description: String,
    targetDate: Date,
    items: [
      {
        title: String,
        topic: { type: Schema.Types.ObjectId, ref: 'Topic' },
        completed: { type: Boolean, default: false },
        position: Number,
      },
    ],
  }),
);
export const StudyPlan = model(
  'StudyPlan',
  owned({
    title: { type: String, required: true },
    topic: { type: Schema.Types.ObjectId, ref: 'Topic' },
    date: { type: Date, required: true, index: true },
    startTime: String,
    durationMinutes: { type: Number, default: 25 },
    priority: { type: String, default: 'medium' },
    completed: { type: Boolean, default: false },
  }),
);
export const StudySession = model(
  'StudySession',
  owned({
    topic: { type: Schema.Types.ObjectId, ref: 'Topic' },
    title: String,
    durationMinutes: { type: Number, required: true, min: 1 },
    type: { type: String, default: 'focus' },
    completedAt: { type: Date, default: Date.now },
  }),
);
export const Note = model(
  'Note',
  owned({
    title: { type: String, required: true },
    content: { type: String, default: '' },
    topic: { type: Schema.Types.ObjectId, ref: 'Topic' },
    category: String,
    favorite: { type: Boolean, default: false },
  }),
);
export const Revision = model(
  'Revision',
  owned({
    title: { type: String, required: true },
    topic: { type: Schema.Types.ObjectId, ref: 'Topic' },
    dueDate: { type: Date, required: true, index: true },
    intervalDays: { type: Number, default: 7 },
    completedAt: Date,
  }),
);
