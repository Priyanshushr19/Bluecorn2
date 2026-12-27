import CompanySettings from '../models/CompanySettings.js';
import { ApiError } from '../middleware/errorHandler.js';
import { isValidEmail, isValidUrl, sanitizeImageAsset, sanitizeString } from '../utils/validators.js';

const STRING_FIELDS = [
  ['companyName', 160],
  ['brandName', 80],
  ['tagline', 180],
  ['primaryPhone', 40],
  ['secondaryPhone', 40],
  ['email', 180],
  ['alternateEmail', 180],
  ['whatsappNumber', 40],
  ['address', 400],
  ['city', 120],
  ['state', 120],
  ['postalCode', 40],
  ['country', 120],
  ['googleMapsDestination', 500],
  ['googleMapsEmbedUrl', 1000],
  ['facebookUrl', 500],
  ['instagramUrl', 500],
  ['linkedinUrl', 500],
  ['youtubeUrl', 500],
  ['aboutShort', 800],
  ['aboutFull', 5000],
  ['founderName', 120],
  ['establishmentYear', 20],
  ['businessType', 160],
  ['gstNumber', 60],
  ['footerDescription', 500],
  ['heroLabel', 120],
  ['heroHeading', 120],
  ['heroSubheading', 180],
  ['heroDescription', 600],
  ['seoTitle', 160],
  ['seoDescription', 320],
];

const URL_FIELDS = [
  'googleMapsEmbedUrl',
  'facebookUrl',
  'instagramUrl',
  'linkedinUrl',
  'youtubeUrl',
];

const EMAIL_FIELDS = ['email', 'alternateEmail'];

export async function getAdminSettings(req, res, next) {
  try {
    const settings = await CompanySettings.getSingleton();
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminSettings(req, res, next) {
  try {
    const settings = await CompanySettings.getSingleton();

    for (const field of EMAIL_FIELDS) {
      if (
        req.body[field] !== undefined &&
        req.body[field] !== null &&
        String(req.body[field]).trim() !== '' &&
        !isValidEmail(req.body[field])
      ) {
        throw new ApiError(400, `Please enter a valid email address for ${field}.`);
      }
    }

    for (const field of URL_FIELDS) {
      if (
        req.body[field] !== undefined &&
        req.body[field] !== null &&
        String(req.body[field]).trim() !== '' &&
        !isValidUrl(req.body[field])
      ) {
        throw new ApiError(400, `Please enter a valid URL for ${field}.`);
      }
    }

    for (const [field, maxLen] of STRING_FIELDS) {
      if (req.body[field] !== undefined) {
        const val = sanitizeString(req.body[field], maxLen);
        settings[field] = EMAIL_FIELDS.includes(field) ? val.toLowerCase() : val;
      }
    }

    for (const imgField of ['logo', 'favicon', 'heroBannerImage']) {
      if (req.body[imgField] !== undefined) {
        settings[imgField] = sanitizeImageAsset(req.body[imgField]) || {};
      }
    }

    await settings.save();

    res.json({
      success: true,
      message: 'Company settings updated successfully.',
      data: settings,
    });
  } catch (err) {
    next(err);
  }
}
