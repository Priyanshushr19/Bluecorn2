import cloudinary, { configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { ApiError } from '../middleware/errorHandler.js';

const FOLDER_MAP = {
  products: 'bluecorn/products',
  categories: 'bluecorn/categories',
  company: 'bluecorn/company',
  banners: 'bluecorn/banners',
};

export function resolveCloudinaryFolder(folderKey = 'products') {
  return FOLDER_MAP[folderKey] || FOLDER_MAP.products;
}

export async function uploadBufferToCloudinary(buffer, folderKey = 'products') {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      503,
      'Cloudinary is not configured yet. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.'
    );
  }

  configureCloudinary();
  const folder = resolveCloudinaryFolder(folderKey);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ fetch_format: 'auto', quality: 'auto:good' }],
      },
      (error, result) => {
        if (error) {
          return reject(new ApiError(502, `Cloudinary upload failed: ${error.message}`));
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(publicId) {
  if (!publicId || !isCloudinaryConfigured()) return null;
  configureCloudinary();
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn('Failed to delete Cloudinary asset:', publicId, err.message);
    return null;
  }
}
