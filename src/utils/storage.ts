import type { AttemptRecord, DeletedPolicy, SyllabusModuleId } from '@/types/exam';

const HISTORY_KEY = 'amvi_attempts_v1';

export interface SavedExamSession {
  mode: 'exam' | 'study';
  runType?: 'full' | 'unit' | 'rapid';
  runUnitId?: SyllabusModuleId;
  runLabel?: string;
  deletedPolicy?: DeletedPolicy;
  questionIds?: string[];
  activeDurationSeconds?: number;
  currentIdx: number;
  remainingSeconds: number;
  answers: Record<string, number | null>;
  visited: Record<string, boolean>;
  markedForReview: string[];
  timeSpentPerQuestion: Record<string, number>;
  studyRevealed: Record<string, boolean>;
}

export function getSessionKey(slug: string): string {
  return `amvi_session_${slug}`;
}

export function loadSavedSession(slug: string): SavedExamSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(getSessionKey(slug));
    return raw ? (JSON.parse(raw) as SavedExamSession) : null;
  } catch {
    return null;
  }
}

export function persistSavedSession(slug: string, session: SavedExamSession): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getSessionKey(slug), JSON.stringify(session));
  } catch {
    // Ignore quota errors
  }
}

export function removeSavedSession(slug: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(getSessionKey(slug));
  } catch {
    // Ignore
  }
}

export function loadAttemptHistory(): AttemptRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as AttemptRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveAttemptRecord(attempt: AttemptRecord): void {
  if (typeof window === 'undefined') return;
  try {
    const list = loadAttemptHistory();
    list.unshift(attempt);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // Ignore
  }
}

export function clearAttemptHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
}
