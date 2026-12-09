<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ArrowDown, Filter, Sparkles } from '@lucide/vue';
import BaseBadge from '@/components/common/BaseBadge.vue';
import type { AttemptRecord, MockPaperSummary, UnitStudySummary } from '@/types/exam';
import { clearAttemptHistory, loadAttemptHistory } from '@/utils/storage';
import MockPaperCard from './MockPaperCard.vue';
import PrepProgressSummary from './PrepProgressSummary.vue';
import QuestionBankExports from './QuestionBankExports.vue';

const props = defineProps<{
  papers: MockPaperSummary[];
  unitSummaries: UnitStudySummary[];
  totalQuestions: number;
}>();

const attempts = ref<AttemptRecord[]>([]);
const selectedType = ref<string>('all');
const searchQuery = ref('');

onMounted(() => {
  attempts.value = loadAttemptHistory();
});

const typeCounts = computed(() => ({
  all: props.papers.length,
  full100: props.papers.filter((p) => p.totalQuestions >= 100).length,
  pyq: props.papers.filter((p) => p.paperType === 'pyq-verified').length,
  practice: props.papers.filter((p) => p.paperType === 'practice-bank').length,
  starter: props.papers.filter((p) => p.paperType === 'starter-verified').length,
}));

const overallStats = computed(() => {
  if (attempts.value.length === 0) return null;
  const totalAttempts = attempts.value.length;
  const avgPct = Math.round(
    attempts.value.reduce((acc, a) => acc + a.percentage, 0) / totalAttempts
  );
  const totalNegLost = Number(
    attempts.value.reduce((acc, a) => acc + a.negativeMarksLost, 0).toFixed(2)
  );
  const bestPct = Math.max(...attempts.value.map((a) => a.percentage));
  return { totalAttempts, avgPct, totalNegLost, bestPct };
});

const filteredPapers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return props.papers.filter((p) => {
    if (selectedType.value === 'full-100' && p.totalQuestions < 100) return false;
    if (
      selectedType.value !== 'all' &&
      selectedType.value !== 'full-100' &&
      p.paperType !== selectedType.value
    ) {
      return false;
    }
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.subtitle.toLowerCase().includes(q) ||
      (p.paperCode ?? '').toLowerCase().includes(q) ||
      (p.categoryNo ?? '').toLowerCase().includes(q)
    );
  });
});

function getBestAttempt(slug: string): AttemptRecord | undefined {
  const matching = attempts.value.filter((a) => a.paperSlug === slug);
  if (matching.length === 0) return undefined;
  return matching.reduce((best, cur) => (cur.netMarks > best.netMarks ? cur : best), matching[0]);
}

function resetHistory() {
  clearAttemptHistory();
  attempts.value = [];
}
</script>

<template>
  <div class="space-y-8">
    <PrepProgressSummary
      v-if="overallStats"
      :total-attempts="overallStats.totalAttempts"
      :best-pct="overallStats.bestPct"
      :avg-pct="overallStats.avgPct"
      :total-neg-lost="overallStats.totalNegLost"
      @reset="resetHistory"
    />

    <section class="space-y-4">
      <div class="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-xl font-bold text-slate-900">Verified Mock Question Papers</h2>
            <a
              href="#study-bank"
              class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
            >
              Jump to Study Bank <ArrowDown class="h-3 w-3" />
            </a>
          </div>
          <p class="mt-0.5 text-xs text-slate-600">
            YAML-driven exam library · Kerala PSC AMVI timing, -1/3 negative marking, verified citations &amp; memory tricks.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="relative">
            <Filter class="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <select
              v-model="selectedType"
              aria-label="Filter paper type"
              class="rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Papers ({{ typeCounts.all }})</option>
              <option v-if="typeCounts.full100 > 0" value="full-100">
                Full 100-Q Official Papers ({{ typeCounts.full100 }})
              </option>
              <option v-if="typeCounts.pyq > 0" value="pyq-verified">
                Official PSC PYQs ({{ typeCounts.pyq }})
              </option>
              <option v-if="typeCounts.practice > 0" value="practice-bank">
                Practice &amp; Topic Banks ({{ typeCounts.practice }})
              </option>
              <option v-if="typeCounts.starter > 0" value="starter-verified">
                Starter Diagnostic ({{ typeCounts.starter }})
              </option>
            </select>
          </div>
          <input
            v-model="searchQuery"
            type="search"
            aria-label="Search mock papers"
            placeholder="Search paper title, code or topic..."
            class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none sm:w-56"
          />
        </div>
      </div>

      <!-- Quick Category Filter Pills -->
      <div class="flex flex-wrap items-center gap-1.5 text-xs">
        <button
          v-for="pill in [
            { id: 'all', label: `All (${typeCounts.all})` },
            { id: 'pyq-verified', label: `Official PSC PYQs (${typeCounts.pyq})` },
            { id: 'practice-bank', label: `Topic & Coaching Banks (${typeCounts.practice})` },
            { id: 'starter-verified', label: `Diagnostic (${typeCounts.starter})` },
          ]"
          :key="pill.id"
          type="button"
          class="rounded-full px-3 py-1 font-semibold transition"
          :class="
            selectedType === pill.id
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          "
          @click="selectedType = pill.id"
        >
          {{ pill.label }}
        </button>
      </div>

      <div v-if="filteredPapers.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
        No mock papers match your search. Clear filters to view all {{ papers.length }} papers.
      </div>

      <div class="grid gap-5 md:grid-cols-2">
        <MockPaperCard
          v-for="paper in filteredPapers"
          :key="paper.slug"
          :paper="paper"
          :best-attempt="getBestAttempt(paper.slug)"
        />

        <div
          class="perf-card flex flex-col justify-between rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-5"
          :class="filteredPapers.length % 2 === 0 && 'md:col-span-2'"
        >
          <div>
            <BaseBadge variant="amber">
              <Sparkles class="h-3.5 w-3.5" />
              YAML Drop-In Pipeline Ready
            </BaseBadge>
            <h3 class="mt-3 text-base font-bold text-slate-900">
              Add New Mocks Easily with Separate YAML Files
            </h3>
            <p class="mt-1.5 text-xs leading-relaxed text-slate-600">
              Drop any verified <code class="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px]">.yaml</code> paper into <code class="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px]">src/content/mocks/</code> and it auto-validates, registers here, and generates its timed <code class="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px]">/exam/&lt;slug&gt;</code> route.
            </p>
          </div>
          <div class="mt-4 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600">
            Share your HTML mock sites anytime to extract, fact-check, enrich with memory tricks, and export each paper as standalone YAML.
          </div>
        </div>
      </div>
    </section>

    <QuestionBankExports
      :unit-summaries="unitSummaries"
      :total-questions="totalQuestions"
      :paper-count="papers.length"
    />
  </div>
</template>
