<script setup lang="ts">
import { ArrowRight, CheckCircle2, Clock, FileText, ShieldCheck } from '@lucide/vue';
import BaseBadge from '@/components/common/BaseBadge.vue';
import type { AttemptRecord, MockPaperSummary } from '@/types/exam';

defineProps<{
  paper: MockPaperSummary;
  bestAttempt?: AttemptRecord;
}>();

function typeLabel(type: MockPaperSummary['paperType']) {
  switch (type) {
    case 'full-mock':
      return 'Full 100-Q Mock';
    case 'pyq-verified':
      return 'Official PSC PYQ';
    case 'practice-bank':
      return 'Practice Bank';
    case 'module-drill':
      return 'Module Drill';
    case 'starter-verified':
      return 'Starter Diagnostic';
  }
}
</script>

<template>
  <article
    class="perf-card flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
  >
    <div>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <BaseBadge variant="blue">{{ typeLabel(paper.paperType) }}</BaseBadge>
        <BaseBadge variant="emerald">
          <ShieldCheck class="h-3.5 w-3.5" />
          {{ paper.verifiedQuestionCount }}/{{ paper.totalQuestions }} Verified
        </BaseBadge>
      </div>

      <h3 class="mt-3 text-base font-bold leading-snug text-slate-900 sm:text-lg">
        {{ paper.title }}
      </h3>
      <p class="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
        {{ paper.subtitle }}
      </p>

      <div class="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
        <div>
          <div class="font-medium text-slate-600">Questions</div>
          <div class="mt-0.5 font-mono font-bold text-slate-900">{{ paper.totalQuestions }}</div>
        </div>
        <div>
          <div class="font-medium text-slate-600">Time Limit</div>
          <div class="mt-0.5 flex items-center justify-center gap-1 font-mono font-bold text-slate-900">
            <Clock class="h-3.5 w-3.5 text-slate-600" />
            {{ Math.round(paper.durationSeconds / 60) }}m
          </div>
        </div>
        <div>
          <div class="font-medium text-slate-600">Neg. Mark</div>
          <div class="mt-0.5 font-mono font-bold text-rose-700">-1/3</div>
        </div>
      </div>

      <p class="mt-3 line-clamp-2 text-[11px] leading-relaxed text-slate-600" :title="paper.sourceCollectionNote">
        <strong class="text-slate-800">Sources:</strong> {{ paper.sourceCollectionNote }}
      </p>
      <div v-if="paper.deletedCount > 0 || paper.reviewNotesCount > 0" class="mt-2 flex flex-wrap gap-1.5">
        <BaseBadge v-if="paper.deletedCount > 0" variant="amber">
          {{ paper.deletedCount }} Deleted (X)
        </BaseBadge>
        <BaseBadge v-if="paper.reviewNotesCount > 0" variant="purple">
          {{ paper.reviewNotesCount }} Key Audit {{ paper.reviewNotesCount === 1 ? 'Note' : 'Notes' }}
        </BaseBadge>
      </div>
    </div>

    <div class="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
      <div v-if="bestAttempt" class="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 class="h-4 w-4 shrink-0" />
        <span class="truncate">Best: {{ bestAttempt.netMarks }}/{{ paper.totalMarks }} ({{ bestAttempt.percentage }}%)</span>
      </div>
      <div v-else class="flex min-w-0 items-center gap-1.5 text-xs text-slate-600">
        <FileText class="h-4 w-4 shrink-0 text-slate-500" />
        <span class="truncate">Not attempted yet</span>
      </div>

      <a
        :href="`/exam/${paper.slug}`"
        class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-800 sm:px-4"
      >
        {{ paper.paperType === 'pyq-verified' ? 'Launch Official Mock' : 'Start Practice' }}
        <ArrowRight class="h-4 w-4" />
      </a>
    </div>
  </article>
</template>
