import type { ImageMetadata } from 'astro';
import sharp from 'sharp';

const cache = new Map<string, Promise<string | undefined>>();

/**
 * A blur-up placeholder for `image`, as a CSS `url()`: a 16 px copy of the image wrapped in an SVG
 * that blurs it (the same technique as next/image). It is a few hundred bytes, so it is inlined in the HTML.
 */
export function blurPlaceholder(image: ImageMetadata, fit: 'cover' | 'contain' = 'cover') {
  // Astro keeps the source path as a private, non-enumerable property
  const file = (image as ImageMetadata & { fsPath?: string }).fsPath;
  if (!file || image.format === 'svg') return Promise.resolve(undefined);
  const key = `${file}|${fit}`;
  if (!cache.has(key)) cache.set(key, build(file, image, fit).catch(() => undefined));
  return cache.get(key)!;
}

async function build(file: string, image: ImageMetadata, fit: 'cover' | 'contain') {
  const tiny = sharp(file).resize(16, 16, { fit: 'inside' });
  const { hasAlpha } = await tiny.metadata();
  const { data, info } = await tiny.webp({ quality: 60, alphaQuality: 60 }).toBuffer({ resolveWithObject: true });
  // Opaque images: force alpha back to 1 after blurring, so the edges do not fade out
  const solid = hasAlpha ? '' : `<feComponentTransfer><feFuncA type='table' tableValues='1 1'/></feComponentTransfer>`;
  const aspect = fit === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet';
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${info.width} ${info.height}' preserveAspectRatio='${aspect}'>` +
    `<filter id='b' color-interpolation-filters='sRGB'><feGaussianBlur stdDeviation='1'/>${solid}</filter>` +
    `<image width='100%' height='100%' preserveAspectRatio='none' filter='url(#b)' href='data:image/webp;base64,${data.toString('base64')}'/></svg>`;
  // only these characters need escaping in an SVG data URL; full encodeURIComponent is ~40% larger
  return `url("data:image/svg+xml,${svg.replace(/[%#<>]/g, encodeURIComponent)}")`;
}
