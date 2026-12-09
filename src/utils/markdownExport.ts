import { OFFICIAL_EXAM_SPEC, SYLLABUS_MODULES, SYLLABUS_MODULE_LIST } from '@/data/officialExamInfo';
import type { ExamQuestion, MockPaper, SyllabusModuleId } from '@/types/exam';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export interface VaultFile {
  name: string;
  tag: string;
  content: string;
  lineCount: number;
  sizeKb: string;
}

function slugify(name: string): string {
  return name
    .replace(/&/g, 'and')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatQuestionMarkdown(paperTitle: string, q: ExamQuestion, indexLabel: string): string {
  const lines: string[] = [];
  lines.push(`### ${indexLabel}. ${q.question}`);
  lines.push('');
  q.options.forEach((opt, i) => {
    lines.push(`- ${LETTERS[i]}) ${opt}`);
  });
  lines.push('');

  if (q.isDeleted || q.correctIndex === null) {
    const prov =
      q.provisionalIndex !== undefined ? ` (provisional key: ${LETTERS[q.provisionalIndex]})` : '';
    lines.push(`**Answer: X — DELETED in Official Final Key**${prov}`);
  } else {
    lines.push(`**Answer: ${LETTERS[q.correctIndex]}) ${q.options[q.correctIndex]}**`);
  }

  if (q.source.verificationNote) {
    lines.push(`> Verification Note: ${q.source.verificationNote}`);
  }
  lines.push(`> Explanation: ${q.explanation}`);
  lines.push(`> Easy Tip to Remember: ${q.memoryTip}`);
  lines.push(`> Area for Improvement: ${q.improvementArea}`);
  lines.push(
    `_Source (${paperTitle}): ${q.source.reference}${q.source.url ? ` · ${q.source.url}` : ''}_`
  );
  lines.push('');
  return lines.join('\n');
}

export function getUnitFilename(moduleId: SyllabusModuleId): string {
  const mod = SYLLABUS_MODULES[moduleId];
  return `AMVI-U${String(mod.unitNo).padStart(2, '0')}-${slugify(mod.shortName)}.md`;
}

export function buildPaperMarkdown(paper: MockPaper): string {
  const lines: string[] = [
    `# ${paper.title}`,
    '',
    `> ${paper.subtitle}`,
    `> Questions: ${paper.questions.length} · Marking: +${paper.marksPerCorrect} correct, -1/3 wrong`,
    `> Sources: ${paper.sourceCollectionNote}`,
    '',
    '---',
    '',
  ];

  for (const q of paper.questions) {
    const prefix = paper.paperCode ? `Q${q.number}` : `#${q.number}`;
    lines.push(formatQuestionMarkdown(paper.title, q, prefix));
  }

  return lines.join('\n');
}

export function buildUnitMarkdown(moduleId: SyllabusModuleId, papers: MockPaper[]): string {
  const mod = SYLLABUS_MODULES[moduleId];
  const entries = papers.flatMap((p) =>
    p.questions
      .filter((q) => q.module === moduleId)
      .map((q) => ({ paperTitle: p.title, paperCode: p.paperCode, paperType: p.paperType, question: q }))
  );

  const officialEntries = entries.filter((e) => e.paperType === 'pyq-verified');
  const practiceEntries = entries.filter((e) => e.paperType !== 'pyq-verified');

  const lines: string[] = [
    `# AMVI Unit ${String(mod.unitNo).padStart(2, '0')} — ${mod.name}`,
    '',
    `> ${OFFICIAL_EXAM_SPEC.commission} · Assistant Motor Vehicle Inspector`,
    `> Questions in this unit: ${entries.length} (${officialEntries.length} official PYQ + ${practiceEntries.length} practice/diagnostic) · Marking: +1 correct, -1/3 wrong`,
    `> Improvement Focus: ${mod.improvementFocus}`,
    '',
    '---',
    '',
  ];

  if (officialEntries.length > 0) {
    lines.push('## A. Actual Official Questions (PYQ Papers)');
    lines.push('');
    officialEntries.forEach((entry) => {
      const prefix = entry.paperCode ? `${entry.paperCode} Q${entry.question.number}` : `Q${entry.question.number}`;
      lines.push(formatQuestionMarkdown(entry.paperTitle, entry.question, prefix));
    });
    lines.push('---', '');
  }

  if (practiceEntries.length > 0) {
    lines.push('## B. Practice Bank & Diagnostic Questions (Attributed Sources)');
    lines.push('');
    practiceEntries.forEach((entry, idx) => {
      lines.push(formatQuestionMarkdown(entry.paperTitle, entry.question, `P${idx + 1}`));
    });
    lines.push('---', '');
  }

  lines.push(
    `**Official Portal:** ${OFFICIAL_EXAM_SPEC.officialWebsite} · [OMR Keys](${OFFICIAL_EXAM_SPEC.omrKeyPortal}) · [Previous Papers](${OFFICIAL_EXAM_SPEC.previousPapersPortal})`
  );
  lines.push('');
  return lines.join('\n');
}

export function buildReadmeMarkdown(papers: MockPaper[]): string {
  const totalQ = papers.reduce((sum, p) => sum + p.questions.length, 0);
  const lines: string[] = [
    '# AMVI Verified Question Bank — README',
    '',
    `> ${OFFICIAL_EXAM_SPEC.commission} · ${OFFICIAL_EXAM_SPEC.postName}`,
    `> Complete verified bank: **${totalQ} questions** across ${papers.length} YAML mock papers`,
    '> Every entry contains: Question · Options (A–D) · Verified Answer · Explanation · Easy Memory Tip · Improvement Area · Source Citation',
    '',
    '## Included Mock Papers',
    '',
    '| # | Paper | Code | Questions |',
    '|---|---|---|---|',
  ];

  papers.forEach((p, idx) => {
    lines.push(`| ${idx + 1} | ${p.title} | ${p.paperCode ?? p.paperType} | ${p.questions.length} |`);
  });

  lines.push('');
  lines.push('## Official Exam Rules & Verification Links');
  lines.push('');
  lines.push('- **Pattern:** 100 MCQs · 100 Marks · 1 Hour 30 Minutes (90 mins) · English Medium');
  lines.push('- **Marking:** +1 correct · -1/3 (-0.33) wrong · 0 unattempted');
  lines.push(
    `- **Official Portal:** ${OFFICIAL_EXAM_SPEC.officialWebsite} · [OMR Keys](${OFFICIAL_EXAM_SPEC.omrKeyPortal}) · [Previous Papers](${OFFICIAL_EXAM_SPEC.previousPapersPortal})`
  );
  lines.push('');
  return lines.join('\n');
}

export function buildFullBankMarkdown(papers: MockPaper[]): string {
  const totalQ = papers.reduce((sum, p) => sum + p.questions.length, 0);
  const lines: string[] = [
    '# Kerala PSC AMVI — Complete Verified Question Bank',
    '',
    `> ${OFFICIAL_EXAM_SPEC.commission} · ${totalQ} Verified Questions across ${papers.length} YAML Mock Papers`,
    '> Official Pattern: 100 Qs · 90 Minutes · +1 Correct / -1/3 Wrong',
    '',
    '---',
    '',
  ];

  for (const p of papers) {
    lines.push(buildPaperMarkdown(p));
    lines.push('\n---\n');
  }

  return lines.join('\n');
}

function makeVaultFile(name: string, tag: string, content: string): VaultFile {
  const bytes = new Blob([content]).size;
  return {
    name,
    tag,
    content,
    lineCount: content.split('\n').length,
    sizeKb: `${(bytes / 1024).toFixed(1)} KB`,
  };
}

export function getVaultFiles(papers: MockPaper[]): VaultFile[] {
  const totalQ = papers.reduce((sum, p) => sum + p.questions.length, 0);
  const files: VaultFile[] = [
    makeVaultFile('AMVI-00-README.md', `Index · ${papers.length} Papers · ${totalQ} Qs`, buildReadmeMarkdown(papers)),
  ];

  // One Markdown file per YAML mock paper
  papers.forEach((p, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const shortTag = `${p.questions.length} Q · ${p.paperCode ?? p.paperType}`;
    files.push(makeVaultFile(`AMVI-${num}-${p.slug}.md`, shortTag, buildPaperMarkdown(p)));
  });

  // Plus unit-wise Markdown files for all syllabus units present across papers
  for (const mod of SYLLABUS_MODULE_LIST) {
    const count = papers.reduce(
      (sum, p) => sum + p.questions.filter((q) => q.module === mod.id).length,
      0
    );
    if (count > 0) {
      files.push(
        makeVaultFile(
          getUnitFilename(mod.id),
          `${count} Q · Unit ${mod.unitNo}: ${mod.shortName}`,
          buildUnitMarkdown(mod.id, papers)
        )
      );
    }
  }

  files.push(
    makeVaultFile(
      'AMVI-Full-All-Papers.md',
      `All ${totalQ} Questions Combined`,
      buildFullBankMarkdown(papers)
    )
  );

  return files;
}

export function downloadMarkdownFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
