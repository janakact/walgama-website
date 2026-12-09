// One-off migration of the old Gatsby site's content into Astro content
// collections. Reads ../walgama-website (a checkout of the old repo).
//
//   node scripts/migrate-content.mjs [path-to-old-repo]
//
// Safe to re-run: it rewrites src/content/** and src/assets/uploads/**.

import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import YAML from 'yaml';
import { fmToUnicode } from './fm-to-unicode.mjs';

const OLD = path.resolve(process.argv[2] ?? '../walgama-website');
const ROOT = path.resolve(import.meta.dirname, '..');
const CONTENT = path.join(ROOT, 'src/content');
const UPLOADS = path.join(ROOT, 'src/assets/uploads');
// Image paths are stored relative to the content file (src/content/<collection>/x.yml),
// which is what both Astro's image() and Sveltia CMS expect.
const UPLOADS_REL = '../../assets/uploads';

const data = JSON.parse(await fs.readFile(path.join(OLD, 'src/data/data.json'), 'utf8'));

// Same slug rules as the old site's src/lib/url.js, so URLs do not change.
const convertToSlug = (txt) =>
  txt.toLowerCase().trim().replace(/ /g, '-').replace(/[^\w-]+/g, '');

const fileSlug = (name) => {
  const { name: base, ext } = path.parse(name);
  return convertToSlug(base).replace(/-+/g, '-') + ext.toLowerCase();
};

const clean = (s) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : s);
const si = (s) => clean(fmToUnicode(s ?? ''));

const copied = new Map();
async function copyImage(dir, name, maxSize = 2000) {
  if (!name) return undefined;
  const key = `${dir}/${name}`;
  if (copied.has(key)) return copied.get(key);
  const src = path.join(OLD, dir, name);
  // PNG product shots are photos with transparency: WebP keeps the alpha at a fraction of the size
  const out = fileSlug(name).replace(/\.png$/, '.webp');
  const dest = path.join(UPLOADS, out);
  let img = sharp(src).rotate().resize(maxSize, maxSize, { fit: 'inside', withoutEnlargement: true });
  img = out.endsWith('.webp') ? img.webp({ quality: 86, alphaQuality: 90 }) : img.jpeg({ quality: 82, mozjpeg: true });
  await img.toFile(dest);
  const rel = `${UPLOADS_REL}/${out}`;
  copied.set(key, rel);
  return rel;
}

async function writeYaml(file, obj) {
  const full = path.join(CONTENT, file);
  await fs.mkdir(path.dirname(full), { recursive: true });
  // drop empty values so the CMS shows blank fields instead of ""
  const pruned = JSON.parse(JSON.stringify(obj, (_, v) => (v === '' || v === null ? undefined : v)));
  await fs.writeFile(full, YAML.stringify(pruned, { lineWidth: 0 }));
}

await fs.rm(CONTENT, { recursive: true, force: true });
await fs.rm(UPLOADS, { recursive: true, force: true });
await fs.mkdir(UPLOADS, { recursive: true });

// Carousel slides
for (const [i, s] of data.slides.entries()) {
  await writeYaml(`slides/slide-${i + 1}.yml`, {
    order: i + 1,
    title: clean(s.name),
    subtitle: si(s.description),
    image: await copyImage('src/images/media', s.image, 2400),
  });
}

// About page
const about = data.about;
await writeYaml('pages/about.yml', {
  aboutEnglish: clean(about.aboutEnglish),
  aboutSinhala: si(about.aboutSinhala),
  founderImage: await copyImage('src/images/media', about.founderImage, 1000),
  objectiveEnglish: clean(about.objectiveEnglish),
  objectiveSinhala: si(about.objectiveSinhala),
  visionEnglish: clean(about.visionEnglish),
  visionSinhala: si(about.visionSinhala),
  achievements: await Promise.all(
    about.achievements.map(async (a) => ({
      english: clean(a.english),
      sinhala: si(a.sinhala),
      image: await copyImage('src/images/media', a.image, 1000),
    })),
  ),
});

// Services
await writeYaml('pages/services.yml', {
  english: clean(data.services.english),
  sinhala: si(data.services.sinhala),
  images: await Promise.all(data.services.images.map((img) => copyImage('src/images/media', img, 1000))),
});

// Categories and products
for (const [ci, cat] of data.products.entries()) {
  const categorySlug = cat.slug || convertToSlug(cat.categoryName);
  await writeYaml(`categories/${categorySlug}.yml`, {
    order: ci + 1,
    name: clean(cat.categoryName),
    nameSinhala: si(cat.categoryNameSinhala),
    image: await copyImage('uploads', cat.image, 1200),
  });
  for (const [pi, p] of cat.products.entries()) {
    const productSlug = p.slug || convertToSlug(p.name);
    await writeYaml(`products/${productSlug}.yml`, {
      order: pi + 1,
      name: clean(p.name),
      nameSinhala: si(p.nameSinhala),
      category: categorySlug,
      image: await copyImage('uploads', p.image, 1200),
      descriptionSinhala: si(p.descriptionSinhala),
      ingredients: clean(p.ingedients),
      bestFor: clean(p.bestFor),
      suggestedUse: clean(p.suggestedUse?.replace(/^\s*:\s*/, '')),
      packSizes: p.packSize ? p.packSize.split('/').map(clean).filter(Boolean) : undefined,
      // the old data only had the brand page; keep it per product so it can be replaced
      darazLink: p.darazLink,
    });
  }
}

// Site-wide settings that were hard-coded in the old components
await writeYaml('settings/site.yml', {
  companyName: 'Walgama Ayurvedic Products (Private) Limited',
  shortName: 'Walgama Ayurveda',
  description:
    'Walgama Ayurveda, Eheliyagoda, Sri Lanka. Ayurvedic oils, syrups and herbal medicines made since 1952.',
  address: 'Wiyalagoda, Eheliyagoda, Sri Lanka.',
  phone: '077 171 8875',
  whatsapp: '94771718875',
  facebook: 'https://www.facebook.com/Walgamaayurveda/',
  instagram: 'https://www.instagram.com/walgamaayurveda',
  youtube: 'https://www.youtube.com/channel/UCBiHq1uAEpm57m3g6mfxy3g',
  darazStore: 'https://www.daraz.lk/walgama-ayurveda-121123006/',
  formspreeId: 'mqkqjroz',
  mapQuery: 'Walgama Ayurveda',
});

// Logo and favicon
// The source logo sits on a paper texture with wide margins. Make the paper transparent
// (alpha from how much green exceeds red/blue), then trim so the text fills the header height.
{
  const { data, info } = await sharp(path.join(OLD, 'src/images/art/logo-with-background.png'))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const greenness = data[i + 1] - Math.max(data[i], data[i + 2]);
    rgba.set([data[i], data[i + 1], data[i + 2], Math.max(0, Math.min(255, ((greenness - 8) * 255) / 30))], j);
  }
  const clear = await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  await sharp(clear)
    .trim({ threshold: 1 })
    .resize({ width: 720 })
    .extend({ top: 6, bottom: 6, left: 6, right: 6, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9, palette: true, quality: 95 })
    .toFile(path.join(ROOT, 'src/assets/logo.png'));
}
await fs.mkdir(path.join(ROOT, 'public'), { recursive: true });
await sharp(path.join(OLD, 'static/logo.jpg')).resize(512, 512, { fit: 'cover' }).png().toFile(path.join(ROOT, 'public/icon-512.png'));
await sharp(path.join(OLD, 'static/logo.jpg')).resize(180, 180, { fit: 'cover' }).png().toFile(path.join(ROOT, 'public/apple-touch-icon.png'));
await fs.copyFile(path.join(OLD, 'static/background2.png'), path.join(ROOT, 'public/paper.png'));

console.log(`Migrated ${copied.size} images, ${data.products.length} categories, ${data.products.flatMap((c) => c.products).length} products.`);
