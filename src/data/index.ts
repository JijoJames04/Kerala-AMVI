import { getCollection } from 'astro:content';
import { SYLLABUS_MODULE_LIST } from '@/data/officialExamInfo';
import type { MockPaper, MockPaperSummary, UnitStudySummary } from '@/types/exam';
import { getUnitFilename } from '@/utils/markdownExport';

/**
 * Loads all YAML mock papers from `src/content/mocks/*.yaml` via Astro Content Collections.
 * Dropping a new `.yaml` file into `src/content/mocks/` automatically registers it everywhere.
 */
export async function getAllMockPapers(): Promise<MockPaper[]> {
  const entries = await getCollection('mocks');
  return entries
    .sort((a, b) => a.data.order - b.data.order)
    .map((entry) => entry.data as MockPaper);
}

export async function getPaperBySlug(slug: string): Promise<MockPaper | undefined> {
  const papers = await getAllMockPapers();
  return papers.find((p) => p.slug === slug);
}

/**
 * Lightweight card metadata without full question arrays (~97% smaller HTML serialization for `/` library).
 */
export function summarizeMockPapers(papers: MockPaper[]): MockPaperSummary[] {
  return papers.map((p) => ({
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    paperType: p.paperType,
    paperCode: p.paperCode,
    categoryNo: p.categoryNo,
    examDate: p.examDate,
    totalQuestions: p.totalQuestions,
    totalMarks: p.totalMarks,
    durationSeconds: p.durationSeconds,
    verifiedQuestionCount: p.verifiedQuestionCount,
    sourceCollectionNote: p.sourceCollectionNote,
    deletedCount: p.questions.filter((q) => q.isDeleted).length,
    reviewNotesCount: p.questions.filter((q) => q.source.status === 'needs-review').length,
  }));
}

export function getUnitStudySummaries(papers: MockPaper[]): UnitStudySummary[] {
  return SYLLABUS_MODULE_LIST.map((mod) => {
    const count = papers.reduce(
      (sum, p) => sum + p.questions.filter((q) => q.module === mod.id).length,
      0
    );
    const filename = getUnitFilename(mod.id);
    return {
      unitNo: mod.unitNo,
      id: mod.id,
      shortName: mod.shortName,
      count,
      filename,
      url: `/vault-files/${filename}`,
    };
  }).filter((item) => item.count > 0);
}
