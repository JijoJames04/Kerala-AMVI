import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { mockPaperSchema } from './schemas/mockPaper';

const mocks = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/mocks' }),
  schema: mockPaperSchema,
});

export const collections = { mocks };
