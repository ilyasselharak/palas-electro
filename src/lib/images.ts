/**
 * Image URL helpers — safe for both server and client.
 *
 * Images live on Cloudinary; `key` is the public_id (e.g. "palas-electro/products/abc123").
 * Cloudinary resizes on the fly and serves AVIF/WebP depending on the browser (f_auto).
 */
const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";

/**
 * Keys that are full URLs point at Palas's own Convex file storage (products cloned from Electro
 * Darna). They are served as-is here and resized by Next's image optimizer in <StoreImage>.
 */
export const isUrlKey = (key: string) => /^https?:\/\//.test(key);

/** Small optimized thumbnail for plain <img> tags (Next's optimizer for URL keys, Cloudinary otherwise). */
export function thumbUrl(key: string, width = 96) {
  return isUrlKey(key) ? `/_next/image?url=${encodeURIComponent(key)}&w=${width}&q=75` : imageUrl(key, width * 2, 75);
}

export function originalUrl(key: string) {
  if (isUrlKey(key)) return key;
  return `https://res.cloudinary.com/${CLOUD}/image/upload/${key}`;
}

export function imageUrl(key: string, width = 1200, quality = 80) {
  if (isUrlKey(key)) return key;
  return `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_${quality},c_limit,w_${width}/${key}`;
}
