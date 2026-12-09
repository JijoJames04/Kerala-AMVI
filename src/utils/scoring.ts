import { SYLLABUS_MODULES } from '@/data/officialExamInfo';
import type { AttemptRecord, DeletedPolicy, ExamQuestion, SyllabusModuleId } from '@/types/exam';

export interface ModulePerformance {
  moduleId: SyllabusModuleId;
  unitNo: number;
  name: string;
  shortName: string;
  color: string;
  total: number;
  attempted: number;
  correct: number;
  wrong: number;
  unattempted: number;
  deleted: number;
  netMarks: number;
  maxMarks: number;
  negativeMarksLost: number;
  accuracyPercent: number;
  avgTimeSeconds: number;
  improvementFocus: string;
  priority: 'critical' | 'moderate' | 'strong';
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function evaluateAttempt(
  paperSlug: string,
  paperTitle: string,
  runLabel: string,
  questions: ExamQuestion[],
  marksPerCorrect: number,
  negativeMarkPerWrong: number,
  totalDurationSeconds: number,
  answers: Record<string, number | null>,
  markedForReview: string[],
  timeSpentPerQuestion: Record<string, number>,
  durationUsedSeconds: number,
  mode: 'exam' | 'study',
  deletedPolicy: DeletedPolicy = 'grace'
): AttemptRecord {
  let correct = 0;
  let wrong = 0;
  let unattempted = 0;
  let deletedCount = 0;

  for (const q of questions) {
    if (q.isDeleted || q.correctIndex === null) {
      deletedCount++;
      continue;
    }
    const selected = answers[q.id];
    if (selected === null || selected === undefined) {
      unattempted++;
    } else if (selected === q.correctIndex) {
      correct++;
    } else {
      wrong++;
    }
  }

  const attempted = correct + wrong;
  const grossMarks = correct * marksPerCorrect;
  const negativeMarksLost = wrong * negativeMarkPerWrong;
  const rawMarksExcludingDeleted = Number((grossMarks - negativeMarksLost).toFixed(2));
  const graceMarks = deletedPolicy === 'grace' ? deletedCount * marksPerCorrect : 0;
  const netMarks = Number((rawMarksExcludingDeleted + graceMarks).toFixed(2));
  const maxMarks =
    deletedPolicy === 'grace'
      ? questions.length * marksPerCorrect
      : (questions.length - deletedCount) * marksPerCorrect;
  const percentage = maxMarks > 0 ? Number(((netMarks / maxMarks) * 100).toFixed(1)) : 0;

  return {
    paperSlug,
    paperTitle,
    runLabel,
    mode,
    deletedPolicy,
    submittedAt: new Date().toISOString(),
    durationUsedSeconds,
    totalDurationSeconds,
    totalQuestions: questions.length,
    attempted,
    correct,
    wrong,
    unattempted,
    deletedCount,
    graceMarks,
    rawMarksExcludingDeleted,
    grossMarks: Number(grossMarks.toFixed(2)),
    negativeMarksLost: Number(negativeMarksLost.toFixed(2)),
    netMarks,
    maxMarks,
    percentage,
    questionIds: questions.map((q) => q.id),
    answers: { ...answers },
    markedForReview: [...markedForReview],
    timeSpentPerQuestion: { ...timeSpentPerQuestion },
  };
}

export function computeModuleBreakdown(
  questions: ExamQuestion[],
  attempt: AttemptRecord,
  marksPerCorrect = 1,
  negativeMarkPerWrong = 1 / 3
): ModulePerformance[] {
  const buckets = new Map<
    SyllabusModuleId,
    {
      total: number;
      attempted: number;
      correct: number;
      wrong: number;
      deleted: number;
      timeTotal: number;
    }
  >();

  for (const q of questions) {
    const cur = buckets.get(q.module) ?? {
      total: 0,
      attempted: 0,
      correct: 0,
      wrong: 0,
      deleted: 0,
      timeTotal: 0,
    };
    cur.total++;
    cur.timeTotal += attempt.timeSpentPerQuestion[q.id] ?? 0;

    if (q.isDeleted || q.correctIndex === null) {
      cur.deleted++;
    } else {
      const selected = attempt.answers[q.id];
      if (selected !== null && selected !== undefined) {
        cur.attempted++;
        if (selected === q.correctIndex) cur.correct++;
        else cur.wrong++;
      }
    }
    buckets.set(q.module, cur);
  }

  const results: ModulePerformance[] = [];
  for (const [moduleId, stats] of buckets.entries()) {
    const info = SYLLABUS_MODULES[moduleId];
    const activeTotal = stats.total - stats.deleted;
    const unattempted = activeTotal - stats.attempted;
    const negLost = Number((stats.wrong * negativeMarkPerWrong).toFixed(2));
    const grace = attempt.deletedPolicy === 'grace' ? stats.deleted * marksPerCorrect : 0;
    const netMarks = Number((stats.correct * marksPerCorrect - negLost + grace).toFixed(2));
    const maxMarks =
      attempt.deletedPolicy === 'grace'
        ? stats.total * marksPerCorrect
        : activeTotal * marksPerCorrect;
    const accuracyPercent =
      stats.attempted > 0 ? Math.round((stats.correct / stats.attempted) * 100) : 0;

    let priority: 'critical' | 'moderate' | 'strong' = 'strong';
    if (accuracyPercent < 60 || negLost >= 1) {
      priority = 'critical';
    } else if (accuracyPercent < 80 || unattempted > 0) {
      priority = 'moderate';
    }

    results.push({
      moduleId,
      unitNo: info.unitNo,
      name: info.name,
      shortName: info.shortName,
      color: info.color,
      total: stats.total,
      attempted: stats.attempted,
      correct: stats.correct,
      wrong: stats.wrong,
      unattempted,
      deleted: stats.deleted,
      netMarks,
      maxMarks,
      negativeMarksLost: negLost,
      accuracyPercent,
      avgTimeSeconds: stats.total > 0 ? Math.round(stats.timeTotal / stats.total) : 0,
      improvementFocus: info.improvementFocus,
      priority,
    });
  }

  return results.sort((a, b) => a.accuracyPercent - b.accuracyPercent);
}
