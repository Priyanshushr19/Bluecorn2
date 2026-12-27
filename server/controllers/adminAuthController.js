import Admin from '../models/Admin.js';
import {
  ADMIN_COOKIE_NAME,
  getCookieOptions,
  signAdminToken,
} from '../middleware/auth.js';
import { ApiError } from '../middleware/errorHandler.js';
import { isValidEmail, sanitizeString } from '../utils/validators.js';

export async function loginAdmin(req, res, next) {
  try {
    const email = sanitizeString(req.body.email, 180).toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required.');
    }
    if (!isValidEmail(email)) {
      throw new ApiError(400, 'Please provide a valid email address.');
    }

    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAdminToken(admin);
    res.cookie(ADMIN_COOKIE_NAME, token, getCookieOptions(req));

    return res.json({
      success: true,
      message: 'Signed in successfully.',
      token,
      data: admin.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function logoutAdmin(req, res) {
  res.clearCookie(ADMIN_COOKIE_NAME, {
    ...getCookieOptions(req),
    maxAge: 0,
  });
  return res.json({ success: true, message: 'Signed out successfully.' });
}

export async function getAdminMe(req, res) {
  return res.json({
    success: true,
    data: req.admin.toSafeObject(),
  });
}

// Explicit guard: public registration is forbidden
export function blockRegistration(req, res) {
  return res.status(403).json({
    success: false,
    message: 'Registration is disabled. BLUECORN operates with a single administrator account.',
  });
}
