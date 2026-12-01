// Shopify's CDN resizes on the fly (and serves WebP/AVIF to browsers that accept it),
// so we never ship the multi-MB originals. next/image timed out fetching those originals.

export const shopifyImage = (url: string, width: number) => {
  const u = new URL(url);
  u.searchParams.set("width", String(width));
  return u.toString();
};

export const shopifySrcSet = (url: string, widths = [480, 800, 1200, 1600]) =>
  widths.map((w) => `${shopifyImage(url, w)} ${w}w`).join(", ");
