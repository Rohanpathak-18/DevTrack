import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../../models/user.model.js';
import { send } from '../../utils/asyncHandler.js';
const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_](?:[a-zA-Z0-9_-]*[a-zA-Z0-9_])?$/, {
      message: 'Use letters, numbers, underscores, or hyphens.',
    }),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});
const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
});
const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  username: u.username,
  email: u.email,
  bio: u.bio,
  interests: u.interests,
  preferences: u.preferences,
});
export async function signup(req, res) {
  const input = signupSchema.parse(req.body);
  const exists = await User.findOne({
    $or: [{ email: input.email.toLowerCase() }, { username: input.username.toLowerCase() }],
  });
  if (exists) {
    const e = new Error('Email or username is already registered.');
    e.statusCode = 409;
    throw e;
  }
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.create({
    ...input,
    email: input.email.toLowerCase(),
    username: input.username.toLowerCase(),
    passwordHash,
  });
  res.cookie(
    'devtrack_token',
    jwt.sign({}, process.env.JWT_SECRET, { subject: user.id, expiresIn: '7d' }),
    cookieOptions(),
  );
  send(res, { user: publicUser(user) }, 'Account created.', 201);
}
export async function login(req, res) {
  const identity = String(req.body.identity || '')
    .toLowerCase()
    .trim();
  const user = await User.findOne({ $or: [{ email: identity }, { username: identity }] }).select(
    '+passwordHash',
  );
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.passwordHash))) {
    const e = new Error('Email/username or password is incorrect.');
    e.statusCode = 401;
    throw e;
  }
  res.cookie(
    'devtrack_token',
    jwt.sign({}, process.env.JWT_SECRET, { subject: user.id, expiresIn: '7d' }),
    cookieOptions(),
  );
  send(res, { user: publicUser(user) }, 'Welcome back.');
}
export function logout(_req, res) {
  res.clearCookie('devtrack_token', { ...cookieOptions(), maxAge: undefined });
  send(res, null, 'Signed out.');
}
export function me(req, res) {
  send(res, { user: publicUser(req.user) });
}
export async function updateProfile(req, res) {
  const allowed = {};
  for (const key of ['name', 'bio', 'interests', 'preferences'])
    if (req.body[key] !== undefined) allowed[key] = req.body[key];
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $set: allowed },
    { new: true, runValidators: true },
  );
  send(res, { user: publicUser(user) }, 'Profile updated.');
}
export async function changePassword(req, res) {
  const user = await User.findById(req.user.id).select('+passwordHash');
  if (!(await bcrypt.compare(String(req.body.currentPassword || ''), user.passwordHash))) {
    const e = new Error('Current password is incorrect.');
    e.statusCode = 400;
    throw e;
  }
  if (String(req.body.newPassword || '').length < 8) {
    const e = new Error('New password must be at least 8 characters.');
    e.statusCode = 400;
    throw e;
  }
  user.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  await user.save();
  send(res, null, 'Password changed.');
}
