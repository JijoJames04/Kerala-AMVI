<script setup lang="ts">
import { computed, ref } from 'vue';
import { ArrowLeft, BookOpen, RotateCcw, SlidersHorizontal } from '@lucide/vue';
import { SYLLABUS_MODULES } from '@/data/officialExamInfo';
import type { AttemptRecord, ExamQuestion, MockPaper, SyllabusModuleId } from '@/types/exam';
import { computeModuleBreakdown } from '@/utils/scoring';
import ModuleDiagnostics from './ModuleDiagnostics.vue';
import QuestionReviewCard from './QuestionReviewCard.vue';
import ScorecardHero from './ScorecardHero.vue';

const props = defineProps<{
  paper: MockPaper;
  questions: ExamQuestion[];
  attempt: AttemptRecord;
}>();

const emit = defineEmits<{
  (e: 'retake', mode: 'exam' | 'study'): void;
  (e: 'back-to-briefing'): void;
}>();

type ReviewFilter = 'all' | 'wrong' | 'unattempted' | 'marked' | 'correct' | 'deleted';

const activeFilter = ref<ReviewFilter>('all');
const selectedModule = ref<SyllabusModuleId | 'all'>('all');

const availableModules = computed(() => {
  const counts = new Map<SyllabusModuleId, number>();
  for (const q of props.questions) {
    counts.set(q.module, (counts.get(q.module) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([id, count]) => ({ mod: SYLLABUS_MODULES[id], count }))
    .sort((a, b) => a.mod.unitNo - b.mod.unitNo);
});

const moduleBreakdown = computed(() =>
  computeModuleBreakdown(
    props.questions,
    props.attempt,
    props.paper.marksPerCorrect,
    props.paper.negativeMarkPerWrong
  )
);

const filterTabs = computed(() => {
  const tabs: Array<{ id: ReviewFilter; label: string }> = [
    { id: 'all', label: `All (${props.questions.length})` },
    { id: 'wrong', label: `Wrong (${props.attempt.wrong})` },
    { id: 'unattempted', label: `Unattempted (${props.attempt.unattempted})` },
    { id: 'marked', label: `Marked (${props.attempt.markedForReview.length})` },
    { id: 'correct', label: `Correct (${props.attempt.correct})` },
  ];
  if (props.attempt.deletedCount > 0) {
    tabs.push({ id: 'deleted', label: `Deleted X (${props.attempt.deletedCount})` });
  }
  return tabs;
});

const filteredQuestions = computed(() => {
  return props.questions.filter((q) => {
    if (selectedModule.value !== 'all' && q.module !== selectedModule.value) return false;
    const ans = props.attempt.answers[q.id];
    const isMarked = props.attempt.markedForReview.includes(q.id);
    const isDel = !!q.isDeleted || q.correctIndex === null;

    if (activeFilter.value === 'deleted') return isDel;
    if (activeFilter.value === 'correct') return !isDel && ans === q.correctIndex;
    if (activeFilter.value === 'wrong')
      return !isDel && ans !== null && ans !== undefined && ans !== q.correctIndex;
    if (activeFilter.value === 'unattempted') return !isDel && (ans === null || ans === undefined);
    if (activeFilter.value === 'marked') return isMarked;
    return true;
  });
});
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div class="flex flex-wrap items-center gap-2">
        <a
          href="/"
          class="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 sm:text-sm"
        >
          <ArrowLeft class="h-4 w-4" />
          Mock Library
        </a>
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 sm:text-sm"
          @click="emit('back-to-briefing')"
        >
          <SlidersHorizontal class="h-4 w-4" />
          Setup / Modes
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 sm:text-sm"
          @click="emit('retake', 'study')"
        >
          <BookOpen class="h-4 w-4" />
          Retry in Guided Mode
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 sm:text-sm"
          @click="emit('retake', 'exam')"
        >
          <RotateCcw class="h-4 w-4" />
          Retake Real Exam
        </button>
      </div>
    </div>

    <ScorecardHero
      :title="paper.title"
      :is-official-paper="paper.paperType === 'pyq-verified'"
      :attempt="attempt"
    />

    <ModuleDiagnostics
      :modules="moduleBreakdown"
      :negative-marks-lost="attempt.negativeMarksLost"
    />

    <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div class="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 md:flex-row md:items-center">
        <div>
          <h2 class="text-lg font-bold text-slate-900">
            Verified Solutions, Source Citations &amp; Memory Tricks
          </h2>
          <p class="text-xs text-slate-500">
            Inspect every answer with source references, step-by-step memory tricks, and topic improvement notes.
          </p>
        </div>

        <select
          v-model="selectedModule"
          aria-label="Filter by unit"
          class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Units in Paper ({{ availableModules.length }})</option>
          <option v-for="item in availableModules" :key="item.mod.id" :value="item.mod.id">
            U{{ item.mod.unitNo }} · {{ item.mod.shortName }} ({{ item.count }})
          </option>
        </select>
      </div>

      <div class="mt-4 flex flex-wrap gap-2">
        <button
          v-for="tab in filterTabs"
          :key="tab.id"
          type="button"
          class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition"
          :class="
            activeFilter === tab.id
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          "
          @click="activeFilter = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="mt-6 space-y-6">
        <div
          v-if="filteredQuestions.length === 0"
          class="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500"
        >
          No questions match the selected filter.
        </div>

        <QuestionReviewCard
          v-for="q in filteredQuestions"
          :key="q.id"
          :question="q"
          :selected-option="attempt.answers[q.id]"
          :time-spent-seconds="attempt.timeSpentPerQuestion[q.id] ?? 0"
        />
      </div>
    </section>
  </div>
</template>
