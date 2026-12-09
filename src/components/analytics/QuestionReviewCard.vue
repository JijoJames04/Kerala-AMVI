<script setup lang="ts">
import { computed } from 'vue';
import { AlertTriangle, CheckCircle2, Clock, ExternalLink, Lightbulb, ShieldCheck, XCircle } from '@lucide/vue';
import BaseBadge from '@/components/common/BaseBadge.vue';
import { SYLLABUS_MODULES } from '@/data/officialExamInfo';
import type { ExamQuestion } from '@/types/exam';

const props = defineProps<{
  question: ExamQuestion;
  selectedOption: number | null | undefined;
  timeSpentSeconds: number;
}>();

const optionLetters = ['A', 'B', 'C', 'D', 'E'] as const;

const status = computed<'correct' | 'wrong' | 'unattempted' | 'deleted'>(() => {
  if (props.question.isDeleted || props.question.correctIndex === null) return 'deleted';
  if (props.selectedOption === null || props.selectedOption === undefined) return 'unattempted';
  return props.selectedOption === props.question.correctIndex ? 'correct' : 'wrong';
});
</script>

<template>
  <article class="perf-card rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5">
    <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <BaseBadge variant="navy" class="rounded-md font-mono">Q{{ question.number }}</BaseBadge>
        <BaseBadge variant="blue" class="rounded-md">
          U{{ SYLLABUS_MODULES[question.module].unitNo }} · {{ SYLLABUS_MODULES[question.module].shortName }}
        </BaseBadge>
        <span class="text-xs text-slate-500">{{ question.topic }}</span>
      </div>

      <div class="flex items-center gap-2">
        <span class="inline-flex items-center gap-1 text-xs text-slate-500">
          <Clock class="h-3.5 w-3.5" />
          {{ timeSpentSeconds }}s
        </span>
        <BaseBadge v-if="status === 'deleted'" variant="amber">
          <AlertTriangle class="h-3.5 w-3.5" /> Deleted (X)
        </BaseBadge>
        <BaseBadge v-else-if="status === 'correct'" variant="emerald">
          <CheckCircle2 class="h-3.5 w-3.5" /> Correct (+1)
        </BaseBadge>
        <BaseBadge v-else-if="status === 'wrong'" variant="rose">
          <XCircle class="h-3.5 w-3.5" /> Wrong (-0.33)
        </BaseBadge>
        <BaseBadge v-else variant="slate">Unattempted (0)</BaseBadge>
      </div>
    </div>

    <p class="text-sm font-semibold leading-relaxed text-slate-900 sm:text-base">
      {{ question.question }}
    </p>

    <div class="mt-3.5 grid gap-2 sm:grid-cols-2">
      <div
        v-for="(opt, idx) in question.options"
        :key="idx"
        class="flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm"
        :class="{
          'border-emerald-400 bg-emerald-50 font-medium text-emerald-950':
            !question.isDeleted && idx === question.correctIndex,
          'border-rose-400 bg-rose-50 text-rose-950':
            !question.isDeleted && selectedOption === idx && idx !== question.correctIndex,
          'border-blue-400 bg-blue-50 text-blue-950':
            question.isDeleted && selectedOption === idx,
          'border-slate-200 bg-white text-slate-700':
            (question.isDeleted && selectedOption !== idx) ||
            (!question.isDeleted && idx !== question.correctIndex && selectedOption !== idx),
        }"
      >
        <span
          class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold"
          :class="{
            'bg-emerald-600 text-white': !question.isDeleted && idx === question.correctIndex,
            'bg-rose-600 text-white':
              !question.isDeleted && selectedOption === idx && idx !== question.correctIndex,
            'bg-blue-600 text-white': question.isDeleted && selectedOption === idx,
            'bg-slate-100 text-slate-600':
              (question.isDeleted && selectedOption !== idx) ||
              (!question.isDeleted && idx !== question.correctIndex && selectedOption !== idx),
          }"
        >
          {{ optionLetters[idx] }}
        </span>
        <span class="flex-1">{{ opt }}</span>
      </div>
    </div>

    <div class="mt-4 grid gap-3 lg:grid-cols-2">
      <div class="rounded-lg border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
        <div class="mb-1 font-bold uppercase tracking-wide text-slate-500">Official Explanation &amp; Verification</div>
        <p>{{ question.explanation }}</p>
      </div>

      <div class="rounded-lg border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-950">
        <div class="mb-1 flex items-center gap-1.5 font-bold uppercase tracking-wide text-amber-800">
          <Lightbulb class="h-4 w-4 text-amber-600" />
          Easy Tip / Trick to Remember
        </div>
        <p>{{ question.memoryTip }}</p>
      </div>
    </div>

    <div class="mt-3 flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs lg:flex-row lg:items-center">
      <div class="flex min-w-0 flex-wrap items-center gap-2 text-slate-600">
        <ShieldCheck
          class="h-4 w-4 shrink-0"
          :class="question.source.status === 'needs-review' ? 'text-amber-600' : 'text-emerald-600'"
        />
        <span class="font-semibold text-slate-800">Source:</span>
        <span>{{ question.source.reference }}</span>
        <span
          v-if="question.source.verificationNote"
          class="rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-900"
        >
          {{ question.source.verificationNote }}
        </span>
        <a
          v-if="question.source.url"
          :href="question.source.url"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex shrink-0 items-center gap-1 font-medium text-blue-600 hover:underline"
        >
          {{ question.source.url.toLowerCase().includes('.pdf') ? 'PDF' : 'Source Link' }} <ExternalLink class="h-3 w-3" />
        </a>
      </div>
      <div class="shrink-0 text-slate-500">
        <span class="font-semibold text-slate-700">Improve:</span> {{ question.improvementArea }}
      </div>
    </div>
  </article>
</template>
