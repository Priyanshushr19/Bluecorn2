import { ApiError } from '../middleware/errorHandler.js';
import { isCloudinaryConfigured } from '../config/cloudinary.js';
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../services/cloudinaryService.js';

export async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      throw new ApiError(400, 'No image file received.');
    }
    const folder = req.body.folder || 'products';
    const result = await uploadBufferToCloudinary(req.file.buffer, folder);
    res.status(201).json({
      success: true,
      message: 'Image uploaded successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function removeImage(req, res, next) {
  try {
    const publicId = String(req.body.publicId || '').trim();
    if (!publicId) throw new ApiError(400, 'publicId is required.');
    await deleteFromCloudinary(publicId);
    res.json({ success: true, message: 'Image removed.' });
  } catch (err) {
    next(err);
  }
}

export function getUploadStatus(req, res) {
  res.json({
    success: true,
    data: {
      cloudinaryConfigured: isCloudinaryConfigured(),
    },
  });
}
