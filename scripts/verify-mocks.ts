import fs from 'node:fs';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';
import { mockPaperSchema } from '../src/schemas/mockPaper';

const rootDir = path.resolve(import.meta.dirname ?? '.', '..');
const mocksDir = path.join(rootDir, 'src', 'content', 'mocks');

interface AuditIssue {
  level: 'ERROR' | 'WARN';
  file: string;
  location: string;
  message: string;
}

const issues: AuditIssue[] = [];
const seenSlugs = new Set<string>();

if (!fs.existsSync(mocksDir)) {
  console.error(`Mocks directory not found: ${mocksDir}`);
  process.exit(1);
}

const files = fs
  .readdirSync(mocksDir)
  .filter((f: string) => f.endsWith('.yaml') || f.endsWith('.yml'))
  .sort();

if (files.length === 0) {
  console.error('No YAML mock files found in src/content/mocks/.');
  process.exit(1);
}

console.log(`\n=== Kerala PSC AMVI Mock Verification Gate (${files.length} YAML file(s)) ===\n`);

for (const file of files) {
  const fullPath = path.join(mocksDir, file);
  let rawDoc: unknown;

  try {
    rawDoc = loadYaml(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    issues.push({
      level: 'ERROR',
      file,
      location: 'YAML',
      message: `YAML parse failed: ${err instanceof Error ? err.message : String(err)}`,
    });
    continue;
  }

  const parsed = mockPaperSchema.safeParse(rawDoc);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      issues.push({
        level: 'ERROR',
        file,
        location: issue.path.join('.') || 'root',
        message: issue.message,
      });
    }
    continue;
  }

  const paper = parsed.data;

  // Cross-file slug uniqueness
  if (seenSlugs.has(paper.slug)) {
    issues.push({
      level: 'ERROR',
      file,
      location: 'slug',
      message: `Duplicate paper slug "${paper.slug}" across mock files.`,
    });
  }
  seenSlugs.add(paper.slug);

  // Paper-level numerical consistency
  if (paper.totalQuestions !== paper.questions.length) {
    issues.push({
      level: 'ERROR',
      file,
      location: 'totalQuestions',
      message: `totalQuestions (${paper.totalQuestions}) does not match questions.length (${paper.questions.length}).`,
    });
  }

  const expectedMarks = Number((paper.questions.length * paper.marksPerCorrect).toFixed(2));
  if (Math.abs(paper.totalMarks - expectedMarks) > 0.01) {
    issues.push({
      level: 'WARN',
      file,
      location: 'totalMarks',
      message: `totalMarks (${paper.totalMarks}) differs from questions.length * marksPerCorrect (${expectedMarks}).`,
    });
  }

  const expectedDuration = paper.questions.length * 54;
  if (paper.isOfficialTiming && Math.abs(paper.durationSeconds - expectedDuration) > 60) {
    issues.push({
      level: 'WARN',
      file,
      location: 'durationSeconds',
      message: `durationSeconds (${paper.durationSeconds}s) differs from official 54s/Q pace (${expectedDuration}s).`,
    });
  }

  // Question-by-question answer & verification checks
  const seenIds = new Set<string>();
  const seenNumbers = new Set<number>();
  let verifiedCount = 0;
  let needsReviewCount = 0;
  let deletedCount = 0;
  let amendedCount = 0;

  for (const q of paper.questions) {
    const qLoc = `Q${q.number} (${q.id})`;

    if (seenIds.has(q.id)) {
      issues.push({ level: 'ERROR', file, location: qLoc, message: `Duplicate question id "${q.id}".` });
    }
    seenIds.add(q.id);

    if (seenNumbers.has(q.number)) {
      issues.push({ level: 'ERROR', file, location: qLoc, message: `Duplicate question number ${q.number}.` });
    }
    seenNumbers.add(q.number);

    // Check distinct non-empty options
    const normalizedOpts = q.options.map((o) => o.trim().toLowerCase());
    if (normalizedOpts.some((o) => o.length === 0)) {
      issues.push({ level: 'ERROR', file, location: qLoc, message: 'Contains an empty option string.' });
    }
    if (new Set(normalizedOpts).size !== q.options.length) {
      issues.push({ level: 'ERROR', file, location: qLoc, message: 'Contains duplicate option texts.' });
    }
    if (q.correctIndex !== null && q.correctIndex >= q.options.length) {
      issues.push({
        level: 'ERROR',
        file,
        location: qLoc,
        message: `correctIndex (${q.correctIndex}) is out of range for ${q.options.length} options.`,
      });
    }

    // Answer key & deletion consistency
    if (q.isDeleted) {
      deletedCount++;
      if (q.correctIndex !== null) {
        issues.push({
          level: 'ERROR',
          file,
          location: qLoc,
          message: 'Deleted question (isDeleted: true) must have correctIndex: null.',
        });
      }
      if (q.source.status !== 'deleted-x') {
        issues.push({
          level: 'ERROR',
          file,
          location: qLoc,
          message: 'Deleted question must have source.status: "deleted-x".',
        });
      }
    } else {
      if (q.correctIndex === null) {
        issues.push({
          level: 'ERROR',
          file,
          location: qLoc,
          message: 'Active question cannot have correctIndex: null unless isDeleted is true.',
        });
      }
      if (q.source.status === 'deleted-x') {
        issues.push({
          level: 'ERROR',
          file,
          location: qLoc,
          message: 'source.status is "deleted-x" but isDeleted is not true.',
        });
      }
    }

    // Provisional key shift must be documented
    if (
      q.provisionalIndex !== undefined &&
      !q.isDeleted &&
      q.provisionalIndex !== q.correctIndex &&
      !q.source.verificationNote
    ) {
      issues.push({
        level: 'WARN',
        file,
        location: qLoc,
        message: 'Provisional key differs from final key; add source.verificationNote explaining the change.',
      });
    }

    // Count verification statuses
    if (q.source.status === 'needs-review') {
      needsReviewCount++;
      if (!q.source.verificationNote) {
        issues.push({
          level: 'WARN',
          file,
          location: qLoc,
          message: 'Question marked "needs-review" should include source.verificationNote.',
        });
      }
    } else if (q.source.status === 'updated-amendment') {
      amendedCount++;
    } else if (q.source.status === 'verified') {
      verifiedCount++;
    }

    if (!q.source.url) {
      issues.push({
        level: 'WARN',
        file,
        location: qLoc,
        message: 'Missing source.url for external verification reference.',
      });
    }
  }

  const totalAccounted = verifiedCount + amendedCount + deletedCount + needsReviewCount;
  if (paper.verifiedQuestionCount !== totalAccounted) {
    issues.push({
      level: 'WARN',
      file,
      location: 'verifiedQuestionCount',
      message: `verifiedQuestionCount (${paper.verifiedQuestionCount}) differs from audited count (${totalAccounted}).`,
    });
  }

  console.log(
    `✓ ${file} [${paper.slug}] — ${paper.questions.length} Qs | Verified: ${verifiedCount}, Amended: ${amendedCount}, Deleted(X): ${deletedCount}, NeedsReview: ${needsReviewCount}`
  );
}

const errors = issues.filter((i) => i.level === 'ERROR');
const warns = issues.filter((i) => i.level === 'WARN');

if (warns.length > 0) {
  console.log(`\nWarnings (${warns.length}):`);
  for (const w of warns) {
    console.log(`  [WARN] ${w.file} -> ${w.location}: ${w.message}`);
  }
}

if (errors.length > 0) {
  console.error(`\nVerification FAILED with ${errors.length} error(s):`);
  for (const e of errors) {
    console.error(`  [ERROR] ${e.file} -> ${e.location}: ${e.message}`);
  }
  process.exit(1);
}

console.log(`\nAll mock question papers passed verification (${errors.length} errors, ${warns.length} warnings).\n`);
