import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

export const ADMIN_COOKIE_NAME = 'bluecorn_admin_token';

export function signAdminToken(admin) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign(
    {
      sub: String(admin._id),
      role: 'ADMIN',
      email: admin.email,
    },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export function getCookieOptions(req) {
  const isHttps =
    Boolean(req?.secure) ||
    String(req?.headers?.['x-forwarded-proto'] || '').includes('https');
  const isCrossSite = process.env.NODE_ENV === 'production' || isHttps;
  return {
    httpOnly: true,
    secure: isCrossSite,
    sameSite: isCrossSite ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

function extractToken(req) {
  const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME];
  if (cookieToken) return cookieToken;

  const authHeader = req.headers?.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
}

export async function requireAdmin(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, message: 'Server auth is misconfigured' });
    }

    const payload = jwt.verify(token, secret);
    if (!payload?.sub || payload.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const admin = await Admin.findById(payload.sub);
    if (!admin || admin.role !== 'ADMIN') {
      return res.status(401).json({ success: false, message: 'Invalid admin session' });
    }

    req.admin = admin;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Session expired or invalid' });
    }
    return next(err);
  }
}
