import { z } from 'astro/zod';

export const syllabusModuleSchema = z.enum([
  'fluid-mechanics',
  'thermal-engineering',
  'machine-elements-boilers',
  'strength-of-materials',
  'engine-systems',
  'chassis-brakes',
  'transmission-electrical',
  'modern-tech-emissions',
  'driving-regulations',
  'mv-act-taxation',
  'general-knowledge',
  'industrial-production',
]);

export const questionSourceSchema = z.object({
  siteName: z.string().min(1),
  url: z.url().optional(),
  reference: z.string().min(1),
  verifiedAt: z.string().min(1),
  status: z.enum(['verified', 'needs-review', 'updated-amendment', 'deleted-x']),
  verificationNote: z.string().optional(),
});

export const examQuestionSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().positive(),
  module: syllabusModuleSchema,
  topic: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  question: z.string().min(1),
  options: z.union([
    z.tuple([z.string(), z.string(), z.string(), z.string()]),
    z.tuple([z.string(), z.string(), z.string(), z.string(), z.string()]),
  ]),
  correctIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).nullable(),
  isDeleted: z.boolean().optional(),
  provisionalIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
  explanation: z.string().min(1),
  memoryTip: z.string().min(1),
  improvementArea: z.string().min(1),
  source: questionSourceSchema,
});

export const mockPaperSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  paperType: z.enum(['full-mock', 'pyq-verified', 'practice-bank', 'module-drill', 'starter-verified']),
  paperCode: z.string().optional(),
  categoryNo: z.string().optional(),
  examDate: z.string().optional(),
  totalQuestions: z.number().int().positive(),
  totalMarks: z.number().positive(),
  durationSeconds: z.number().int().positive(),
  marksPerCorrect: z.number().positive().default(1),
  negativeMarkPerWrong: z.number().nonnegative().default(1 / 3),
  isOfficialTiming: z.boolean().default(true),
  verifiedQuestionCount: z.number().int().nonnegative(),
  sourceCollectionNote: z.string().min(1),
  officialLinks: z
    .array(
      z.object({
        label: z.string().min(1),
        url: z.url(),
        fileNote: z.string().min(1),
      })
    )
    .optional(),
  lastVerified: z.string().min(1),
  order: z.number().int().default(100),
  questions: z.array(examQuestionSchema).min(1),
});
