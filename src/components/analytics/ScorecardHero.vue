<script setup lang="ts">
import { computed } from 'vue';
import { Award } from '@lucide/vue';
import type { AttemptRecord } from '@/types/exam';
import { formatDuration } from '@/utils/scoring';

const props = defineProps<{
  title: string;
  attempt: AttemptRecord;
  isOfficialPaper?: boolean;
}>();

const readinessSummary = computed(() => {
  const pct = props.attempt.percentage;
  if (pct >= 75) {
    return 'Strong command over core engineering and MV Act sections with well-controlled negative marking.';
  }
  if (pct >= 55) {
    return 'Solid baseline. Eliminating avoidable wrong guesses (-1/3 penalty) and revising flagged units will lift you into top rank range.';
  }
  if (props.attempt.mode === 'exam') {
    return 'Use the Tips & Tricks and Unit Diagnostics below to strengthen your weak units, then re-test under real exam timing.';
  }
  return 'Use the Tips & Tricks and Unit Diagnostics below to strengthen fundamentals before attempting under strict exam timing.';
});

const accuracyPercent = computed(() => {
  if (props.attempt.attempted === 0) return 0;
  return Math.round((props.attempt.correct / props.attempt.attempted) * 100);
});

const avgPaceSeconds = computed(() => {
  if (props.attempt.totalQuestions === 0) return 0;
  return Math.round(props.attempt.durationUsedSeconds / props.attempt.totalQuestions);
});
</script>

<template>
  <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div class="border-b border-slate-100 bg-gradient-to-r from-[#0f294a] to-[#1e3a8a] px-6 py-6 text-white">
      <div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div class="mb-2 flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-100">
              <Award class="h-3.5 w-3.5 shrink-0" />
              {{ isOfficialPaper ? 'Official Evaluation (-1/3)' : 'KPSC-Pattern Evaluation (-1/3)' }}
            </span>
            <span class="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-blue-100">
              {{ attempt.runLabel }} · {{ attempt.mode === 'exam' ? 'Strict Exam' : 'Guided Study' }}
            </span>
          </div>
          <h1 class="text-xl font-bold sm:text-2xl">{{ title }}</h1>
          <p class="mt-1 text-sm text-blue-100/90">{{ readinessSummary }}</p>
          <p v-if="attempt.deletedCount > 0" class="mt-1.5 text-xs text-amber-200">
            <template v-if="attempt.deletedPolicy === 'grace'">
              Includes +{{ attempt.graceMarks }} grace for {{ attempt.deletedCount }} deleted (‘X’) question(s) · Raw excluding deleted: {{ attempt.rawMarksExcludingDeleted }} / {{ attempt.maxMarks - attempt.graceMarks }}
            </template>
            <template v-else>
              {{ attempt.deletedCount }} deleted (‘X’) question(s) excluded from total score.
            </template>
          </p>
        </div>
        <div class="shrink-0 rounded-xl bg-white/10 px-5 py-3.5 text-center backdrop-blur-xs">
          <div class="text-xs font-medium uppercase tracking-wider text-blue-200">Net Score</div>
          <div class="mt-0.5 font-mono text-3xl font-extrabold text-white">
            {{ attempt.netMarks }} <span class="text-lg font-medium text-blue-200">/ {{ attempt.maxMarks }}</span>
          </div>
          <div class="mt-1 text-xs font-semibold text-emerald-300">{{ attempt.percentage }}% Net Score</div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-2 divide-y divide-slate-100 sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0">
      <div class="p-4 text-center">
        <div class="text-xs font-medium text-slate-500">Attempted</div>
        <div class="mt-1 font-mono text-xl font-bold text-slate-900">
          {{ attempt.attempted }}<span class="text-sm font-normal text-slate-600">/{{ attempt.totalQuestions }}</span>
        </div>
      </div>
      <div class="p-4 text-center">
        <div class="text-xs font-medium text-emerald-600">Correct (+1)</div>
        <div class="mt-1 font-mono text-xl font-bold text-emerald-600">{{ attempt.correct }}</div>
      </div>
      <div class="p-4 text-center">
        <div class="text-xs font-medium text-rose-600">Wrong (-1/3)</div>
        <div class="mt-1 font-mono text-xl font-bold text-rose-600">{{ attempt.wrong }}</div>
      </div>
      <div class="p-4 text-center">
        <div class="text-xs font-medium text-rose-600">Neg. Marks Lost</div>
        <div class="mt-1 font-mono text-xl font-bold text-rose-700">-{{ attempt.negativeMarksLost }}</div>
      </div>
      <div class="p-4 text-center">
        <div class="text-xs font-medium text-slate-500">Accuracy</div>
        <div class="mt-1 font-mono text-xl font-bold text-slate-900">{{ accuracyPercent }}%</div>
      </div>
      <div class="p-4 text-center">
        <div class="text-xs font-medium text-slate-500">Time Used</div>
        <div class="mt-1 font-mono text-xl font-bold text-slate-900">
          {{ formatDuration(attempt.durationUsedSeconds) }}
        </div>
        <div class="text-[11px] font-medium text-slate-600">~{{ avgPaceSeconds }}s / Q</div>
      </div>
    </div>
  </section>
</template>
