<script setup lang="ts">
import { computed } from 'vue';
import { AlertTriangle, Target, TrendingUp } from '@lucide/vue';
import BaseBadge from '@/components/common/BaseBadge.vue';
import ProgressBar from '@/components/common/ProgressBar.vue';
import type { ModulePerformance } from '@/utils/scoring';

const props = defineProps<{
  modules: ModulePerformance[];
  negativeMarksLost: number;
}>();

const weakModules = computed(() =>
  props.modules.filter((m) => m.priority !== 'strong' || m.negativeMarksLost > 0)
);

function barTone(priority: ModulePerformance['priority']): 'rose' | 'amber' | 'emerald' {
  if (priority === 'critical') return 'rose';
  if (priority === 'moderate') return 'amber';
  return 'emerald';
}
</script>

<template>
  <section class="grid gap-6 lg:grid-cols-3">
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
      <div class="mb-4">
        <h2 class="flex items-center gap-2 text-lg font-bold text-slate-900">
          <TrendingUp class="h-5 w-5 text-blue-600" />
          Module-wise Performance Breakdown
        </h2>
        <p class="text-xs text-slate-500">Sorted from lowest accuracy to highest so weakest areas appear first.</p>
      </div>

      <div class="space-y-3.5">
        <div
          v-for="mod in modules"
          :key="mod.moduleId"
          class="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="text-sm font-semibold text-slate-900">{{ mod.name }}</span>
              <BaseBadge v-if="mod.priority === 'critical'" variant="rose">Priority Fix</BaseBadge>
              <BaseBadge v-else-if="mod.priority === 'moderate'" variant="amber">Needs Polish</BaseBadge>
              <BaseBadge v-else variant="emerald">Strong</BaseBadge>
            </div>
            <div class="font-mono text-xs font-semibold text-slate-700">
              Net: {{ mod.netMarks }}/{{ mod.maxMarks }} · Accuracy: {{ mod.accuracyPercent }}%
            </div>
          </div>

          <div class="mt-2">
            <ProgressBar :percent="mod.accuracyPercent" :tone="barTone(mod.priority)" />
          </div>

          <div class="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              Correct: <strong class="text-emerald-700">{{ mod.correct }}</strong> · Wrong:
              <strong class="text-rose-700">{{ mod.wrong }}</strong> · Unattempted:
              <strong>{{ mod.unattempted }}</strong><template v-if="mod.deleted > 0"> · Deleted (X): <strong class="text-amber-700">{{ mod.deleted }}</strong></template>
            </span>
            <span v-if="mod.negativeMarksLost > 0" class="font-medium text-rose-600">
              Lost -{{ mod.negativeMarksLost }} marks to wrong guesses
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50/80 to-white p-5 shadow-sm">
      <h2 class="flex items-center gap-2 text-lg font-bold text-slate-900">
        <Target class="h-5 w-5 text-amber-600" />
        Areas for Improvement
      </h2>
      <p class="mt-1 text-xs text-slate-600">
        Actionable revision plan generated from your wrong answers, negative marks, and unattempted topics.
      </p>

      <div class="mt-4 space-y-3">
        <div
          v-if="negativeMarksLost >= 1"
          class="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
        >
          <div class="flex items-center gap-1.5 font-bold text-rose-800">
            <AlertTriangle class="h-4 w-4 shrink-0" />
            Control Negative Marking (-{{ negativeMarksLost }} lost)
          </div>
          <p class="mt-1 leading-relaxed">
            Every 3 wrong guesses erase 1 full correct answer. Skip questions unless you can eliminate at least 2 options with certainty.
          </p>
        </div>

        <div
          v-for="mod in weakModules"
          :key="mod.moduleId"
          class="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-2xs"
        >
          <div class="font-bold text-slate-900">{{ mod.shortName }} ({{ mod.accuracyPercent }}% acc.)</div>
          <p class="mt-1 leading-relaxed text-slate-600">{{ mod.improvementFocus }}</p>
        </div>

        <div
          v-if="weakModules.length === 0 && negativeMarksLost === 0"
          class="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900"
        >
          <div class="font-bold">Zero Weak Modules Detected!</div>
          <p class="mt-1">
            Clean accuracy across all 6 syllabus areas. Practice full 100-question papers under 90-minute pressure to lock in speed.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
