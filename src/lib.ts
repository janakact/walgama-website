import { getCollection, getEntry } from 'astro:content';

const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) => a.data.order - b.data.order;

export async function getSettings() {
  const entry = await getEntry('settings', 'site');
  if (!entry) throw new Error('src/content/settings/site.yml is missing');
  return entry.data;
}

export async function getPage(id: 'about' | 'services') {
  const entry = await getEntry('pages', id);
  if (!entry) throw new Error(`src/content/pages/${id}.yml is missing`);
  return entry.data;
}

export const getSlides = async () => (await getCollection('slides')).sort(byOrder);
export const getCategories = async () => (await getCollection('categories')).sort(byOrder);

export async function getProducts(categoryId?: string) {
  const all = await getCollection('products', (p) => !categoryId || p.data.category.id === categoryId);
  return all.sort(byOrder);
}

export const categoryUrl = (id: string) => `/category/${id}/`;
export const productUrl = (id: string) => `/product/${id}/`;

export const navLinks = [
  { href: '/#home', label: 'Home' },
  { href: '/#products', label: 'Products' },
  { href: '/#about', label: 'About' },
  { href: '/#services', label: 'Services' },
  { href: '/contact/', label: 'Contact' },
];
