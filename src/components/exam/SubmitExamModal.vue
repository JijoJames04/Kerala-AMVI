<script setup lang="ts">
import { AlertCircle, CheckCircle2 } from '@lucide/vue';
import MetricTile from '@/components/common/MetricTile.vue';
import { formatDuration } from '@/utils/scoring';

defineProps<{
  mode: 'exam' | 'study';
  totalAnswered: number;
  totalQuestions: number;
  markedCount: number;
  remainingSeconds: number;
  elapsedStudySeconds?: number;
}>();

const emit = defineEmits<{
  (e: 'cancel'): void;
  (e: 'confirm'): void;
}>();
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
    <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <div class="flex items-center gap-2 text-lg font-bold text-slate-900">
        <AlertCircle class="h-5 w-5 text-blue-600" />
        {{ mode === 'study' ? 'Finish Study Session?' : 'Submit Exam Paper?' }}
      </div>
      <p class="mt-1 text-xs text-slate-500">
        Once submitted, your net score will be calculated with Kerala PSC -1/3 negative marking.
      </p>

      <div class="mt-4 grid grid-cols-2 gap-2.5">
        <MetricTile label="Answered" :value="totalAnswered" tone="emerald" />
        <MetricTile label="Unanswered" :value="totalQuestions - totalAnswered" tone="slate" />
        <MetricTile label="Marked for Review" :value="markedCount" tone="purple" />
        <MetricTile
          :label="mode === 'study' ? 'Study Time Spent' : 'Time Remaining'"
          :value="formatDuration(mode === 'study' ? (elapsedStudySeconds ?? 0) : remainingSeconds)"
          tone="blue"
        />
      </div>

      <div class="mt-6 flex justify-end gap-2.5">
        <button
          type="button"
          class="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          @click="emit('cancel')"
        >
          {{ mode === 'study' ? 'Continue Studying' : 'Back to Exam' }}
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
          @click="emit('confirm')"
        >
          <CheckCircle2 class="h-4 w-4" />
          {{ mode === 'study' ? 'View Report' : 'Confirm Submit' }}
        </button>
      </div>
    </div>
  </div>
</template>
