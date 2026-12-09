<script setup lang="ts">
import { FileCheck2, X } from '@lucide/vue';
import type { ExamQuestion } from '@/types/exam';
import { getPaletteButtonClass, getPaletteState } from '@/utils/palette';

const props = defineProps<{
  questions: ExamQuestion[];
  currentIdx: number;
  answers: Record<string, number | null>;
  markedForReview: string[];
  visited: Record<string, boolean>;
  stats: {
    answered: number;
    notAnswered: number;
    marked: number;
    answeredMarked: number;
    notVisited: number;
  };
  isDrawer?: boolean;
}>();

const emit = defineEmits<{
  (e: 'jump', index: number): void;
  (e: 'submit'): void;
  (e: 'close'): void;
}>();

function buttonClasses(qId: string, idx: number): string {
  const state = getPaletteState(qId, props.answers, props.markedForReview, props.visited);
  return getPaletteButtonClass(state, idx === props.currentIdx);
}
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="border-b border-slate-100 pb-3">
      <div class="flex items-center justify-between">
        <span class="text-sm font-bold text-slate-900">Question Palette</span>
        <button
          v-if="isDrawer"
          type="button"
          aria-label="Close question palette"
          class="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          @click="emit('close')"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <div class="mt-2 grid grid-cols-2 gap-1.5 text-[11px] text-slate-600">
        <div class="flex items-center gap-1.5">
          <span class="h-3 w-3 rounded bg-emerald-600" />
          Answered ({{ stats.answered }})
        </div>
        <div class="flex items-center gap-1.5">
          <span class="h-3 w-3 rounded bg-rose-500" />
          Not Answered ({{ stats.notAnswered }})
        </div>
        <div class="flex items-center gap-1.5">
          <span class="h-3 w-3 rounded bg-purple-600" />
          Marked ({{ stats.marked }})
        </div>
        <div class="flex items-center gap-1.5">
          <span class="h-3 w-3 rounded bg-indigo-600" />
          Ans+Marked ({{ stats.answeredMarked }})
        </div>
        <div class="col-span-2 flex items-center gap-1.5">
          <span class="h-3 w-3 rounded border border-slate-300 bg-white" />
          Not Visited ({{ stats.notVisited }})
        </div>
      </div>
    </div>

    <div
      class="psc-scroll mt-4 grid grid-cols-5 content-start gap-2 overflow-y-auto p-1"
      :class="isDrawer ? 'flex-1' : 'max-h-[52vh]'"
    >
      <button
        v-for="(q, idx) in questions"
        :key="q.id"
        type="button"
        class="flex h-10 items-center justify-center rounded-lg border font-mono text-xs font-bold transition"
        :class="buttonClasses(q.id, idx)"
        :title="`#${idx + 1} (Official Q${q.number})`"
        @click="emit('jump', idx)"
      >
        {{ idx + 1 }}
      </button>
    </div>

    <div class="mt-auto border-t border-slate-100 pt-4">
      <button
        type="button"
        class="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700"
        @click="emit('submit')"
      >
        <FileCheck2 class="h-4 w-4" />
        Submit Final Paper
      </button>
    </div>
  </div>
</template>
