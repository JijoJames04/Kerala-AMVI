<script setup lang="ts">
import { Download, FileText } from '@lucide/vue';
import type { UnitStudySummary } from '@/types/exam';

defineProps<{
  unitSummaries: UnitStudySummary[];
  totalQuestions: number;
  paperCount: number;
}>();
</script>

<template>
  <section id="study-bank" class="perf-card scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div class="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
      <div>
        <h2 class="text-lg font-bold text-slate-900">
          Unit-Wise Markdown Study Bank ({{ totalQuestions }} Verified Questions)
        </h2>
        <p class="text-xs text-slate-600">
          Pre-compiled across all {{ unitSummaries.length }} active units from {{ paperCount }} YAML mock papers — options, answers, explanations &amp; memory tricks.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <a
          href="/vault"
          class="inline-flex shrink-0 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
        >
          Open MD Vault &amp; .zip →
        </a>
        <a
          href="/vault-files/AMVI-Full-All-Papers.md"
          download="AMVI-Full-All-Papers.md"
          class="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800"
        >
          <Download class="h-4 w-4" />
          Download Full Bank (.md)
        </a>
      </div>
    </div>

    <div class="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      <a
        v-for="item in unitSummaries"
        :key="item.id"
        :href="item.url"
        :download="item.filename"
        class="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-blue-400 hover:bg-blue-50/50"
      >
        <div class="min-w-0">
          <div class="font-mono text-[11px] font-bold text-blue-700">
            Unit {{ item.unitNo }} · {{ item.count }} Qs
          </div>
          <div class="truncate text-xs font-semibold text-slate-900">{{ item.shortName }}</div>
        </div>
        <FileText class="h-4 w-4 shrink-0 text-slate-500" />
      </a>
    </div>
  </section>
</template>
