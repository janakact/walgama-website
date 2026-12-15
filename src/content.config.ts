import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Field names here must match public/admin/config.yml (the CMS editor).

const slides = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/slides' }),
  schema: ({ image }) =>
    z.object({
      order: z.number().default(0),
      title: z.string(),
      subtitle: z.string().optional(),
      image: image(),
      credit: z.string().optional(),
      creditLink: z.url().optional(),
    }),
});

const categories = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/categories' }),
  schema: ({ image }) =>
    z.object({
      order: z.number().default(0),
      name: z.string(),
      nameSinhala: z.string().optional(),
      image: image().optional(),
    }),
});

const products = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/products' }),
  schema: ({ image }) =>
    z.object({
      order: z.number().default(0),
      name: z.string(),
      nameSinhala: z.string().optional(),
      category: reference('categories'),
      image: image().optional(),
      descriptionSinhala: z.string().optional(),
      ingredients: z.string().optional(),
      bestFor: z.string().optional(),
      suggestedUse: z.string().optional(),
      packSizes: z.array(z.string()).default([]),
      darazLink: z.url().optional(),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.object({
      // about
      aboutEnglish: z.string().optional(),
      aboutSinhala: z.string().optional(),
      founderImage: image().optional(),
      objectiveEnglish: z.string().optional(),
      objectiveSinhala: z.string().optional(),
      visionEnglish: z.string().optional(),
      visionSinhala: z.string().optional(),
      achievements: z
        .array(z.object({ english: z.string(), sinhala: z.string().optional(), image: image().optional() }))
        .default([]),
      // services
      english: z.string().optional(),
      sinhala: z.string().optional(),
      images: z.array(image()).default([]),
    }),
});

const settings = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/settings' }),
  schema: z.object({
    companyName: z.string(),
    shortName: z.string(),
    description: z.string(),
    address: z.string(),
    phone: z.string(),
    whatsapp: z.string().optional(),
    facebook: z.url().optional(),
    instagram: z.url().optional(),
    youtube: z.url().optional(),
    darazStore: z.url().optional(),
    formspreeId: z.string().optional(),
    mapQuery: z.string().optional(),
    highlights: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
  }),
});

export const collections = { slides, categories, products, pages, settings };
