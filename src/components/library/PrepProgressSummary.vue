<script setup lang="ts">
import { BarChart3, Trash2 } from '@lucide/vue';
import MetricTile from '@/components/common/MetricTile.vue';

defineProps<{
  totalAttempts: number;
  bestPct: number;
  avgPct: number;
  totalNegLost: number;
}>();

const emit = defineEmits<{
  (e: 'reset'): void;
}>();
</script>

<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
      <div class="flex items-center gap-2">
        <BarChart3 class="h-5 w-5 text-blue-600" />
        <h2 class="text-base font-bold text-slate-900">Your Preparation Progress</h2>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-rose-600"
        @click="emit('reset')"
      >
        <Trash2 class="h-3.5 w-3.5" />
        Reset Local History
      </button>
    </div>

    <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <MetricTile label="Mocks Completed" :value="totalAttempts" tone="slate" />
      <MetricTile label="Best Net Score" :value="`${bestPct}%`" tone="emerald" />
      <MetricTile label="Average Score" :value="`${avgPct}%`" tone="blue" />
      <MetricTile label="Total Neg. Marks Lost" :value="`-${totalNegLost}`" tone="rose" />
    </div>
  </section>
</template>
