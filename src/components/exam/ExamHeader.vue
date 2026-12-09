<script setup lang="ts">
import { computed } from 'vue';
import { Clock, Grid2x2 } from '@lucide/vue';
import { formatDuration } from '@/utils/scoring';

const props = defineProps<{
  title: string;
  mode: 'exam' | 'study';
  currentQuestionNumber: number;
  totalQuestions: number;
  remainingSeconds: number;
  totalDurationSeconds: number;
  elapsedStudySeconds?: number;
}>();

const emit = defineEmits<{
  (e: 'open-palette'): void;
  (e: 'request-submit'): void;
}>();

const isLowTime = computed(() => props.mode === 'exam' && props.remainingSeconds <= 300);
const isWarningTime = computed(
  () =>
    props.mode === 'exam' &&
    props.remainingSeconds <= Math.floor(props.totalDurationSeconds * 0.25) &&
    !isLowTime.value
);
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-slate-200 bg-[#0f294a] text-white shadow-sm">
    <div class="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6">
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <span class="truncate text-xs font-bold sm:text-base">{{ title }}</span>
          <span
            class="hidden shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold sm:inline-block"
            :class="mode === 'exam' ? 'bg-blue-500/30 text-blue-100' : 'bg-amber-500/30 text-amber-100'"
          >
            {{ mode === 'exam' ? 'Real Exam' : 'Guided Study' }}
          </span>
        </div>
        <div class="truncate text-[11px] text-blue-200">
          <span class="hidden sm:inline">Marking: +1 Correct | -1/3 Wrong · </span>Q{{ currentQuestionNumber }} of {{ totalQuestions }}
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-1.5 sm:gap-3">
        <div
          v-if="mode === 'exam'"
          class="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs font-bold transition sm:px-3 sm:text-base"
          :class="{
            'animate-pulse bg-rose-600 text-white': isLowTime,
            'bg-amber-500 text-slate-950': isWarningTime,
            'bg-white/15 text-white': !isLowTime && !isWarningTime,
          }"
        >
          <Clock class="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span>{{ formatDuration(remainingSeconds) }}</span>
        </div>
        <div
          v-else
          class="flex items-center gap-1.5 rounded-lg bg-amber-500/20 px-2.5 py-1.5 font-mono text-xs font-bold text-amber-100 sm:px-3 sm:text-sm"
          title="Untimed self-paced study timer"
        >
          <Clock class="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span class="hidden sm:inline">Study:</span>
          <span>{{ formatDuration(elapsedStudySeconds ?? 0) }}</span>
        </div>

        <button
          type="button"
          aria-label="Open question palette"
          class="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/25 lg:hidden sm:px-3"
          @click="emit('open-palette')"
        >
          <Grid2x2 class="h-4 w-4" />
          <span class="hidden sm:inline">Palette</span>
        </button>

        <button
          type="button"
          class="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-500 sm:px-3.5 sm:text-sm"
          @click="emit('request-submit')"
        >
          {{ mode === 'study' ? 'Finish' : 'Submit' }}
        </button>
      </div>
    </div>
  </header>
</template>
