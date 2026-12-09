<script setup lang="ts">
import { AlertTriangle, Bookmark, ChevronLeft, ChevronRight, Eraser, Lightbulb, ShieldCheck } from '@lucide/vue';
import BaseBadge from '@/components/common/BaseBadge.vue';
import { SYLLABUS_MODULES } from '@/data/officialExamInfo';
import type { ExamQuestion } from '@/types/exam';

defineProps<{
  question: ExamQuestion;
  displayNumber: number;
  selectedOption: number | null | undefined;
  isMarked: boolean;
  isStudyMode: boolean;
  isStudyRevealed: boolean;
  isOfficialPaper: boolean;
  timeSpentSeconds: number;
  isFirst: boolean;
  isLast: boolean;
}>();

const emit = defineEmits<{
  (e: 'select-option', optionIdx: number): void;
  (e: 'clear-response'): void;
  (e: 'mark-next'): void;
  (e: 'prev'): void;
  (e: 'next'): void;
  (e: 'reveal-study'): void;
}>();

const optionLetters = ['A', 'B', 'C', 'D', 'E'] as const;
</script>

<template>
  <section class="flex min-w-0 flex-1 flex-col justify-between rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div class="p-5 sm:p-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-md bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
            #{{ displayNumber }} · {{ isOfficialPaper ? 'Official ' : '' }}Q{{ question.number }}
          </span>
          <BaseBadge variant="blue">
            U{{ SYLLABUS_MODULES[question.module].unitNo }} · {{ SYLLABUS_MODULES[question.module].shortName }}
          </BaseBadge>
          <BaseBadge v-if="question.isDeleted || question.source.status === 'deleted-x'" variant="amber">
            <AlertTriangle class="h-3.5 w-3.5" />
            Deleted (‘X’)
          </BaseBadge>
          <BaseBadge v-else-if="question.source.status === 'needs-review'" variant="purple">
            <AlertTriangle class="h-3.5 w-3.5" />
            Key Audit Note
          </BaseBadge>
          <BaseBadge v-else variant="emerald">
            <ShieldCheck class="h-3.5 w-3.5" />
            Verified
          </BaseBadge>
        </div>
        <div class="text-xs text-slate-500">
          Time on Q: <span class="font-mono font-semibold">{{ timeSpentSeconds }}s</span>
        </div>
      </div>

      <h2 class="text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">
        {{ question.question }}
      </h2>

      <div class="mt-5 space-y-3">
        <button
          v-for="(opt, idx) in question.options"
          :key="idx"
          type="button"
          class="flex w-full items-start gap-3.5 rounded-xl border-2 px-4 py-3.5 text-left transition"
          :class="
            selectedOption === idx
              ? 'border-blue-600 bg-blue-50/70 shadow-2xs'
              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
          "
          @click="emit('select-option', idx)"
        >
          <span
            class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition"
            :class="selectedOption === idx ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'"
          >
            {{ optionLetters[idx] }}
          </span>
          <span class="flex-1 text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
            {{ opt }}
          </span>
        </button>
      </div>

      <div v-if="isStudyMode" class="mt-5 border-t border-slate-100 pt-4">
        <button
          v-if="!isStudyRevealed"
          type="button"
          class="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          @click="emit('reveal-study')"
        >
          <Lightbulb class="h-4 w-4 text-amber-600" />
          Check Answer &amp; Memory Trick
        </button>

        <div
          v-else
          class="space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-slate-800"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span v-if="question.isDeleted || question.correctIndex === null" class="font-bold text-amber-800">
              Official Final Key: DELETED (‘X’)
            </span>
            <span v-else class="font-bold text-emerald-700">
              {{ isOfficialPaper ? 'Official Key' : 'Verified Source Answer' }}: Option {{ optionLetters[question.correctIndex] }}
            </span>
            <span class="text-slate-500">{{ question.source.reference }}</span>
          </div>
          <p v-if="question.source.verificationNote" class="rounded-lg border border-amber-300 bg-white/90 p-2.5 text-amber-950">
            <strong>Audit Note:</strong> {{ question.source.verificationNote }}
          </p>
          <p>{{ question.explanation }}</p>
          <div class="rounded-lg bg-white p-3 text-amber-950 shadow-2xs">
            <strong class="text-amber-800">Tip to Remember:</strong> {{ question.memoryTip }}
          </div>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3.5 sm:px-6">
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-purple-300 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-800 transition hover:bg-purple-100"
          @click="emit('mark-next')"
        >
          <Bookmark class="h-3.5 w-3.5" />
          {{ isMarked ? 'Marked · Next' : 'Mark for Review & Next' }}
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          @click="emit('clear-response')"
        >
          <Eraser class="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          :disabled="isFirst"
          class="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          @click="emit('prev')"
        >
          <ChevronLeft class="h-4 w-4" />
          Previous
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-800 sm:text-sm"
          @click="emit('next')"
        >
          {{ isLast ? (isStudyMode ? 'Finish & Review' : 'Review & Submit') : 'Save & Next' }}
          <ChevronRight class="h-4 w-4" />
        </button>
      </div>
    </div>
  </section>
</template>
