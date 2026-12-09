import type { PaletteState } from '@/types/exam';

export interface PaletteLegendItem {
  state: PaletteState;
  label: string;
  swatchClass: string;
}

export const PALETTE_LEGEND: PaletteLegendItem[] = [
  { state: 'not-visited', label: 'Not Visited', swatchClass: 'border border-slate-300 bg-white text-slate-700' },
  { state: 'not-answered', label: 'Not Answered', swatchClass: 'bg-rose-500 text-white' },
  { state: 'answered', label: 'Answered', swatchClass: 'bg-emerald-600 text-white' },
  { state: 'marked-review', label: 'Marked for Review', swatchClass: 'bg-purple-600 text-white' },
  {
    state: 'answered-marked',
    label: 'Answered & Marked for Review (Evaluated)',
    swatchClass: 'bg-indigo-600 text-white',
  },
];

export function getPaletteState(
  qId: string,
  answers: Record<string, number | null>,
  markedForReview: string[],
  visited: Record<string, boolean>
): PaletteState {
  const hasAnswer = answers[qId] !== null && answers[qId] !== undefined;
  const isMarked = markedForReview.includes(qId);
  const isVisited = !!visited[qId];

  if (hasAnswer && isMarked) return 'answered-marked';
  if (isMarked) return 'marked-review';
  if (hasAnswer) return 'answered';
  if (isVisited) return 'not-answered';
  return 'not-visited';
}

export function getPaletteButtonClass(
  state: PaletteState,
  isCurrent: boolean
): string {
  const ring = isCurrent ? 'ring-2 ring-slate-900 ring-offset-2' : '';

  switch (state) {
    case 'answered':
      return `bg-emerald-600 text-white border-emerald-700 ${ring}`;
    case 'answered-marked':
      return `bg-indigo-600 text-white border-indigo-700 ${ring}`;
    case 'marked-review':
      return `bg-purple-600 text-white border-purple-700 ${ring}`;
    case 'not-answered':
      return `bg-rose-500 text-white border-rose-600 ${ring}`;
    default:
      return `bg-white text-slate-700 border-slate-300 hover:bg-slate-100 ${ring}`;
  }
}
