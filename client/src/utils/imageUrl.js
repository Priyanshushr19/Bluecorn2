/**
 * Applies responsive Cloudinary delivery transforms (`f_auto,q_auto:good,w_...`)
 * for Cloudinary URLs while leaving local/static URLs untouched.
 */
export function optimizeImageUrl(url, width = 1000) {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }
  const transform = `f_auto,q_auto:good,w_${width},c_limit`;
  if (url.includes('/upload/f_auto')) return url;
  return url.replace('/upload/', `/upload/${transform}/`);
}
