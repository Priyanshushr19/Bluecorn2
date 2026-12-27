export function isValidEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function isValidUrl(value = '') {
  const trimmed = String(value).trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeString(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function sanitizeImageAsset(asset) {
  if (!asset || typeof asset !== 'object') return undefined;
  return {
    url: sanitizeString(asset.url || '', 1000),
    publicId: sanitizeString(asset.publicId || '', 300),
    width: Number.isFinite(Number(asset.width)) ? Number(asset.width) : null,
    height: Number.isFinite(Number(asset.height)) ? Number(asset.height) : null,
    format: sanitizeString(asset.format || '', 20),
    bytes: Number.isFinite(Number(asset.bytes)) ? Number(asset.bytes) : null,
  };
}

export function parsePagination(query = {}, defaults = { page: 1, limit: 12, maxLimit: 50 }) {
  const page = Math.max(1, parseInt(query.page, 10) || defaults.page);
  const rawLimit = parseInt(query.limit, 10) || defaults.limit;
  const limit = Math.min(defaults.maxLimit, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}
