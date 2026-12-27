import multer from 'multer';
import { ApiError } from './errorHandler.js';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const storage = multer.memoryStorage();

export const uploadSingleImage = multer({
  storage,
  limits: {
    fileSize: 8 * 1024 * 1024, // 8MB max after client compression
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_TYPES.has(file.mimetype)) {
      return cb(
        new ApiError(400, 'Unsupported image type. Allowed: JPEG, PNG, WebP, GIF, AVIF.')
      );
    }
    return cb(null, true);
  },
}).single('image');
