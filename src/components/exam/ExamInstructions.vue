<script setup lang="ts">
import { computed, ref } from 'vue';
import { ExternalLink, Layers, Lightbulb, Play, ShieldCheck, Shuffle } from '@lucide/vue';
import MetricTile from '@/components/common/MetricTile.vue';
import { OFFICIAL_EXAM_SPEC, SYLLABUS_MODULES } from '@/data/officialExamInfo';
import type { AttemptRecord, DeletedPolicy, MockPaper, SyllabusModuleId } from '@/types/exam';
import { PALETTE_LEGEND } from '@/utils/palette';

export interface RunSelection {
  mode: 'exam' | 'study';
  runType: 'full' | 'unit' | 'rapid';
  unitId?: SyllabusModuleId;
  deletedPolicy: DeletedPolicy;
}

const props = defineProps<{
  paper: MockPaper;
  hasSavedSession: boolean;
  lastCompletedAttempt: AttemptRecord | null;
}>();

const emit = defineEmits<{
  (e: 'start', config: RunSelection): void;
  (e: 'resume'): void;
  (e: 'view-last'): void;
}>();

const runType = ref<'full' | 'unit' | 'rapid'>('full');
const selectedUnit = ref<SyllabusModuleId>(props.paper.questions[0]?.module ?? 'fluid-mechanics');
const deletedPolicy = ref<DeletedPolicy>('grace');

const isOfficialPyq = computed(() => props.paper.paperType === 'pyq-verified');
const hasFiveOptions = computed(() => props.paper.questions.some((q) => q.options.length > 4));

const fullRunTitle = computed(() => {
  if (props.paper.paperType === 'pyq-verified') return 'Full Official Paper';
  if (props.paper.paperType === 'starter-verified') return 'Complete Diagnostic';
  return 'Complete Practice Set';
});

const availableUnits = computed(() => {
  const counts = new Map<SyllabusModuleId, { total: number; deleted: number }>();
  for (const q of props.paper.questions) {
    const cur = counts.get(q.module) ?? { total: 0, deleted: 0 };
    cur.total++;
    if (q.isDeleted) cur.deleted++;
    counts.set(q.module, cur);
  }
  return Array.from(counts.entries())
    .map(([id, stat]) => ({
      info: SYLLABUS_MODULES[id],
      total: stat.total,
      deleted: stat.deleted,
    }))
    .sort((a, b) => a.info.unitNo - b.info.unitNo);
});

const activeSetStats = computed(() => {
  let qs = props.paper.questions;
  if (runType.value === 'unit') {
    qs = qs.filter((q) => q.module === selectedUnit.value);
  }

  const rawDeleted = qs.filter((q) => q.isDeleted || q.correctIndex === null).length;

  if (runType.value === 'rapid') {
    const rapidPool =
      deletedPolicy.value === 'exclude'
        ? qs.filter((q) => !q.isDeleted && q.correctIndex !== null)
        : qs;
    const count = Math.min(25, rapidPool.length);
    const secs = count * 54;
    const rapidDeletedPool = deletedPolicy.value === 'exclude' ? 0 : rawDeleted;
    return {
      count,
      minutes: Math.max(1, Math.round(secs / 60)),
      verifiedCount: count,
      deletedInPool: rawDeleted,
      deletedActive: rapidDeletedPool,
      deletedNote:
        rawDeleted > 0
          ? `Random 25 draw from ${qs.length} Qs (paper contains ${rawDeleted} official ‘X’ deletions).`
          : 'All questions in this set have active keys.',
    };
  }

  const finalQs =
    deletedPolicy.value === 'exclude'
      ? qs.filter((q) => !q.isDeleted && q.correctIndex !== null)
      : qs;

  const baseDuration =
    runType.value === 'full' ? props.paper.durationSeconds : qs.length * 54;
  const secs =
    deletedPolicy.value === 'exclude' && qs.length > 0 && finalQs.length !== qs.length
      ? Math.round(baseDuration * (finalQs.length / qs.length))
      : baseDuration;

  const verifiedInSet = finalQs.filter((q) => !!q.source.reference).length;

  return {
    count: finalQs.length,
    minutes: Math.max(1, Math.round(secs / 60)),
    verifiedCount: verifiedInSet,
    deletedInPool: rawDeleted,
    deletedActive: finalQs.filter((q) => q.isDeleted).length,
    deletedNote:
      rawDeleted > 0
        ? `This selection contains ${rawDeleted} question(s) marked ‘X’ (deleted) in the official Final Key.`
        : 'All questions in this set have active keys.',
  };
});

function launch(mode: 'exam' | 'study') {
  emit('start', {
    mode,
    runType: runType.value,
    unitId: runType.value === 'unit' ? selectedUnit.value : undefined,
    deletedPolicy: deletedPolicy.value,
  });
}
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 py-8 sm:px-6">
    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div class="bg-gradient-to-r from-[#0f294a] to-[#1d4ed8] px-6 py-6 text-white">
        <div class="flex items-start gap-2 text-xs font-semibold uppercase tracking-wider text-blue-200">
          <ShieldCheck class="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          <span v-if="isOfficialPyq">
            {{ OFFICIAL_EXAM_SPEC.commission }} · {{ paper.paperCode ?? 'Official PYQ' }}
          </span>
          <span v-else>
            {{ paper.categoryNo ?? 'Verified Practice Bank' }} · Kerala PSC AMVI Prep
          </span>
        </div>
        <h1 class="mt-2 text-xl font-bold sm:text-2xl">{{ paper.title }}</h1>
        <p class="mt-1 text-sm text-blue-100">{{ paper.subtitle }}</p>
      </div>

      <div class="space-y-6 p-6">
        <div
          v-if="hasSavedSession"
          class="flex flex-col justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center"
        >
          <div>
            <div class="text-sm font-bold text-blue-950">Unfinished Exam Session Found</div>
            <p class="text-xs text-blue-800">
              Your answers and remaining countdown timer were auto-saved locally.
            </p>
          </div>
          <button
            type="button"
            class="shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            @click="emit('resume')"
          >
            Resume Saved Exam
          </button>
        </div>

        <div
          v-if="lastCompletedAttempt"
          class="flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center"
        >
          <div>
            <div class="text-sm font-bold text-emerald-950">
              Last Run ({{ lastCompletedAttempt.runLabel }}): {{ lastCompletedAttempt.netMarks }} /
              {{ lastCompletedAttempt.maxMarks }} ({{ lastCompletedAttempt.percentage }}%)
            </div>
            <p class="text-xs text-emerald-800">
              Review verified answers, memory tips, and areas for improvement from your last run.
            </p>
          </div>
          <button
            type="button"
            class="shrink-0 rounded-lg border border-emerald-600 bg-white px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
            @click="emit('view-last')"
          >
            View Last Scorecard
          </button>
        </div>

        <!-- Run Type Selector -->
        <div class="space-y-3">
          <h2 class="text-sm font-bold text-slate-900">1. Choose Practice Mode</h2>
          <div class="grid gap-3" :class="paper.questions.length > 25 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'">
            <button
              type="button"
              class="rounded-xl border-2 p-3.5 text-left transition"
              :class="
                runType === 'full'
                  ? 'border-blue-600 bg-blue-50/70'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              "
              @click="runType = 'full'"
            >
              <div class="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Play class="h-4 w-4 text-blue-600" />
                {{ fullRunTitle }}
              </div>
              <p class="mt-1 text-xs text-slate-600">
                All {{ paper.totalQuestions }} Qs · {{ Math.round(paper.durationSeconds / 60) }} mins
              </p>
            </button>

            <button
              type="button"
              class="rounded-xl border-2 p-3.5 text-left transition"
              :class="
                runType === 'unit'
                  ? 'border-blue-600 bg-blue-50/70'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              "
              @click="runType = 'unit'"
            >
              <div class="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Layers class="h-4 w-4 text-sky-600" />
                Unit Drill
              </div>
              <p class="mt-1 text-xs text-slate-600">Focus on one syllabus unit at 54s/Q pace</p>
            </button>

            <button
              v-if="paper.questions.length > 25"
              type="button"
              class="rounded-xl border-2 p-3.5 text-left transition"
              :class="
                runType === 'rapid'
                  ? 'border-blue-600 bg-blue-50/70'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              "
              @click="runType = 'rapid'"
            >
              <div class="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Shuffle class="h-4 w-4 text-purple-600" />
                Rapid 25
              </div>
              <p class="mt-1 text-xs text-slate-600">Random 25 Qs · 22.5 mins fitness check</p>
            </button>
          </div>

          <!-- Unit Dropdown when Unit Drill selected -->
          <div v-if="runType === 'unit'" class="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <label class="mb-1.5 block text-xs font-bold text-slate-700" for="unitSelect">
              Select Syllabus Unit to Drill:
            </label>
            <select
              id="unitSelect"
              v-model="selectedUnit"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              <option v-for="u in availableUnits" :key="u.info.id" :value="u.info.id">
                Unit {{ u.info.unitNo }}: {{ u.info.name }} ({{ u.total }} {{ u.total === 1 ? 'Q' : 'Qs' }}{{ u.deleted ? ` · ${u.deleted}X` : '' }})
              </option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricTile
            label="Questions"
            :value="`${activeSetStats.count} ${activeSetStats.count === 1 ? 'MCQ' : 'MCQs'}`"
          />
          <MetricTile
            label="Duration"
            :value="`${activeSetStats.minutes} ${activeSetStats.minutes === 1 ? 'Min' : 'Mins'}`"
          />
          <MetricTile label="Marking Scheme" value="+1 / -1/3" />
          <MetricTile
            label="Audited"
            :value="`${activeSetStats.verifiedCount}/${activeSetStats.count}`"
            tone="emerald"
          />
        </div>

        <!-- Deleted-Question Policy when paper/selection contains 'X' questions -->
        <div
          v-if="activeSetStats.deletedInPool > 0"
          class="rounded-xl border border-amber-200 bg-amber-50/70 p-4"
        >
          <div class="text-xs font-bold uppercase tracking-wide text-amber-900">
            Official Final Key Policy for Deleted (‘X’) Questions
          </div>
          <p class="mt-1 text-xs text-amber-900/90">{{ activeSetStats.deletedNote }}</p>
          <div class="mt-3 grid gap-2.5 sm:grid-cols-2">
            <label
              class="flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs"
              :class="deletedPolicy === 'grace' ? 'border-amber-500 bg-white' : 'border-amber-200 bg-amber-50/50'"
            >
              <input v-model="deletedPolicy" type="radio" value="grace" class="mt-0.5 accent-amber-600" />
              <span>
                <strong class="block text-slate-900">+1 Grace to Everyone (KPSC Convention)</strong>
                <span class="text-slate-600">Keeps all questions; awards +1 grace for ‘X’ items.</span>
              </span>
            </label>
            <label
              class="flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs"
              :class="deletedPolicy === 'exclude' ? 'border-amber-500 bg-white' : 'border-amber-200 bg-amber-50/50'"
            >
              <input v-model="deletedPolicy" type="radio" value="exclude" class="mt-0.5 accent-amber-600" />
              <span>
                <strong class="block text-slate-900">Exclude Deleted Questions</strong>
                <span class="text-slate-600">Removes ‘X’ items from this run and adjusts duration &amp; total marks.</span>
              </span>
            </label>
          </div>
        </div>

        <div class="grid gap-6 md:grid-cols-2">
          <div class="space-y-2.5 text-sm text-slate-700">
            <h2 class="font-bold text-slate-900">
              {{ isOfficialPyq ? 'Official Exam Rules' : 'Mock Evaluation Rules (KPSC Pattern)' }}
            </h2>
            <ul class="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600">
              <li><strong>Correct Answer:</strong> +{{ paper.marksPerCorrect }} mark awarded.</li>
              <li>
                <strong>Negative Marking:</strong> {{ OFFICIAL_EXAM_SPEC.negativeMarkFraction }} mark (0.33) deducted for every wrong answer, matching Kerala PSC OMR rules.
              </li>
              <li><strong>Unattempted Questions:</strong> Zero marks deducted.</li>
              <li>
                <strong>Timer Modes:</strong> Real Exam auto-submits at 00:00; Guided Study tracks elapsed study time without time-out pressure.
              </li>
              <li>
                <strong>Keyboard Shortcuts:</strong>
                <kbd class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">
                  {{ hasFiveOptions ? 'A–E' : 'A–D' }}
                </kbd> /
                <kbd class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">
                  {{ hasFiveOptions ? '1–5' : '1–4' }}
                </kbd> answer ·
                <kbd class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">N</kbd>/<kbd class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">P</kbd> navigate ·
                <kbd class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">M</kbd> mark.
              </li>
            </ul>
          </div>

          <div class="space-y-2.5">
            <h2 class="text-sm font-bold text-slate-900">Question Palette Legend</h2>
            <div class="grid grid-cols-1 gap-2 text-xs text-slate-700 sm:grid-cols-2">
              <div
                v-for="(item, idx) in PALETTE_LEGEND"
                :key="item.state"
                class="flex items-center gap-2.5"
                :class="idx === PALETTE_LEGEND.length - 1 && 'sm:col-span-2'"
              >
                <span
                  class="h-6 w-6 shrink-0 rounded text-center font-mono leading-6"
                  :class="item.swatchClass"
                >
                  {{ idx + 1 }}
                </span>
                <span>{{ item.label }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Source Documents -->
        <div
          v-if="paper.officialLinks && paper.officialLinks.length > 0"
          class="rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <div class="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            {{ isOfficialPyq ? 'Official Source Documents (keralapsc.gov.in)' : 'Reference Source Pages' }}
          </div>
          <div class="flex flex-wrap gap-2.5">
            <a
              v-for="link in paper.officialLinks"
              :key="link.url"
              :href="link.url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
            >
              {{ link.label }}
              <ExternalLink class="h-3 w-3" />
            </a>
          </div>
        </div>

        <div class="flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
          <a href="/" class="text-xs font-medium text-slate-500 hover:text-slate-800">
            &larr; Return to Mock Library
          </a>
          <div class="flex flex-wrap gap-3">
            <button
              type="button"
              class="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
              @click="launch('study')"
            >
              <Lightbulb class="h-4 w-4 text-amber-600" />
              Start Guided Study Mode
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
              @click="launch('exam')"
            >
              <Play class="h-4 w-4" />
              Start Real Timed Exam
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
