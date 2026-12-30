import mongoose from 'mongoose';
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    username: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    bio: { type: String, default: '', maxlength: 300 },
    interests: [{ type: String }],
    preferences: {
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
      dailyGoalMinutes: { type: Number, default: 60 },
    },
  },
  { timestamps: true },
);
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ username: 1 }, { unique: true });
export default mongoose.model('User', userSchema);
