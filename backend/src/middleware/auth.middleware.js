import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.devtrack_token;
    if (!token)
      return res.status(401).json({ success: false, message: 'Please sign in to continue.' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(payload.sub).select('-passwordHash');
    if (!req.user) return res.status(401).json({ success: false, message: 'Account not found.' });
    next();
  } catch {
    res
      .status(401)
      .json({ success: false, message: 'Your session has expired. Please sign in again.' });
  }
}
