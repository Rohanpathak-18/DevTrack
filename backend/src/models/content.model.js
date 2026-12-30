import mongoose from 'mongoose';
const categorySchema = new mongoose.Schema(
  {
    name: { type: String, unique: true, required: true },
    slug: { type: String, unique: true, required: true },
    description: String,
    difficulty: { type: String, default: 'All levels' },
    order: Number,
  },
  { timestamps: true },
);
const topicSchema = new mongoose.Schema(
  {
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    slug: String,
    description: String,
    article: { type: String, default: '' },
    difficulty: { type: String, default: 'Beginner' },
    estimatedMinutes: { type: Number, default: 30 },
    prerequisites: [String],
    takeaways: [String],
    isBuiltIn: { type: Boolean, default: false },
  },
  { timestamps: true },
);
topicSchema.index({ category: 1, title: 1 }, { unique: true });
export const Category = mongoose.model('Category', categorySchema);
export const Topic = mongoose.model('Topic', topicSchema);
