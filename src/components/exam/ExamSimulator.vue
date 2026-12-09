<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import ExamResultsReport from '@/components/analytics/ExamResultsReport.vue';
import { SYLLABUS_MODULES } from '@/data/officialExamInfo';
import type { AttemptRecord, DeletedPolicy, ExamQuestion, MockPaper, SyllabusModuleId } from '@/types/exam';
import { getPaletteState } from '@/utils/palette';
import { evaluateAttempt } from '@/utils/scoring';
import {
  loadAttemptHistory,
  loadSavedSession,
  persistSavedSession,
  removeSavedSession,
  saveAttemptRecord,
} from '@/utils/storage';
import ExamHeader from './ExamHeader.vue';
import ExamInstructions, { type RunSelection } from './ExamInstructions.vue';
import QuestionPalette from './QuestionPalette.vue';
import QuestionViewer from './QuestionViewer.vue';
import SubmitExamModal from './SubmitExamModal.vue';

const props = defineProps<{
  paper: MockPaper;
}>();

type Phase = 'instructions' | 'running' | 'results';

const isOfficialPaper = computed(() => props.paper.paperType === 'pyq-verified');
const defaultFullLabel = computed(() => {
  if (props.paper.paperType === 'pyq-verified') return 'Full Official Paper';
  if (props.paper.paperType === 'starter-verified') return 'Complete Diagnostic';
  return 'Complete Practice Set';
});

const phase = ref<Phase>('instructions');
const mode = ref<'exam' | 'study'>('exam');
const runType = ref<'full' | 'unit' | 'rapid'>('full');
const runUnitId = ref<SyllabusModuleId | undefined>(undefined);
const runLabel = ref(defaultFullLabel.value);
const deletedPolicy = ref<DeletedPolicy>('grace');
const activeQuestions = shallowRef<ExamQuestion[]>(props.paper.questions);
const activeDurationSeconds = ref(props.paper.durationSeconds);

const currentIdx = ref(0);
const remainingSeconds = ref(props.paper.durationSeconds);
const elapsedStudySeconds = ref(0);
const answers = ref<Record<string, number | null>>({});
const visited = ref<Record<string, boolean>>({});
const markedForReview = ref<string[]>([]);
const timeSpentPerQuestion = ref<Record<string, number>>({});
const studyRevealed = ref<Record<string, boolean>>({});
const showPaletteDrawer = ref(false);
const showSubmitModal = ref(false);
const finalAttempt = shallowRef<AttemptRecord | null>(null);
const hasSavedSession = ref(false);
const lastCompletedAttempt = shallowRef<AttemptRecord | null>(null);

let timerInterval: ReturnType<typeof setInterval> | null = null;

const currentQuestion = computed(() => activeQuestions.value[currentIdx.value]);

const paletteStats = computed(() => {
  let answered = 0;
  let notAnswered = 0;
  let marked = 0;
  let answeredMarked = 0;
  let notVisited = 0;

  for (const q of activeQuestions.value) {
    const state = getPaletteState(q.id, answers.value, markedForReview.value, visited.value);
    if (state === 'answered') answered++;
    else if (state === 'not-answered') notAnswered++;
    else if (state === 'marked-review') marked++;
    else if (state === 'answered-marked') answeredMarked++;
    else notVisited++;
  }

  return {
    answered,
    notAnswered,
    marked,
    answeredMarked,
    notVisited,
    totalAnswered: answered + answeredMarked,
  };
});

function buildQuestionSubset(sel: RunSelection): {
  qs: ExamQuestion[];
  duration: number;
  label: string;
} {
  let pool = [...props.paper.questions];
  const exclDeleted = sel.deletedPolicy === 'exclude';

  if (sel.runType === 'unit' && sel.unitId) {
    let qs = pool.filter((q) => q.module === sel.unitId);
    if (exclDeleted) {
      const filtered = qs.filter((q) => !q.isDeleted && q.correctIndex !== null);
      if (filtered.length > 0) qs = filtered;
    }
    const mod = SYLLABUS_MODULES[sel.unitId];
    return {
      qs,
      duration: Math.max(60, qs.length * 54),
      label: `Unit ${mod.unitNo}: ${mod.shortName}`,
    };
  }

  if (sel.runType === 'rapid') {
    if (exclDeleted) {
      const filtered = pool.filter((q) => !q.isDeleted && q.correctIndex !== null);
      if (filtered.length > 0) pool = filtered;
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const qs = pool.slice(0, Math.min(25, pool.length));
    return {
      qs,
      duration: Math.max(60, qs.length * 54),
      label: 'Rapid 25 Draw',
    };
  }

  if (exclDeleted) {
    const filtered = pool.filter((q) => !q.isDeleted && q.correctIndex !== null);
    if (filtered.length > 0) {
      const scaledDuration = Math.max(
        60,
        Math.round(props.paper.durationSeconds * (filtered.length / props.paper.questions.length))
      );
      return {
        qs: filtered,
        duration: scaledDuration,
        label: `${defaultFullLabel.value} (Active Only)`,
      };
    }
  }

  return {
    qs: pool,
    duration: props.paper.durationSeconds,
    label: defaultFullLabel.value,
  };
}

function saveSessionState() {
  if (phase.value !== 'running') return;
  const savedRem =
    mode.value === 'study'
      ? Math.max(0, activeDurationSeconds.value - elapsedStudySeconds.value)
      : remainingSeconds.value;
  persistSavedSession(props.paper.slug, {
    mode: mode.value,
    runType: runType.value,
    runUnitId: runUnitId.value,
    runLabel: runLabel.value,
    deletedPolicy: deletedPolicy.value,
    questionIds: activeQuestions.value.map((q) => q.id),
    activeDurationSeconds: activeDurationSeconds.value,
    currentIdx: currentIdx.value,
    remainingSeconds: savedRem,
    answers: answers.value,
    visited: visited.value,
    markedForReview: markedForReview.value,
    timeSpentPerQuestion: timeSpentPerQuestion.value,
    studyRevealed: studyRevealed.value,
  });
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function startTimer() {
  stopTimer();
  timerInterval = setInterval(() => {
    const q = currentQuestion.value;
    if (q) {
      timeSpentPerQuestion.value[q.id] = (timeSpentPerQuestion.value[q.id] ?? 0) + 1;
    }

    if (mode.value === 'study') {
      elapsedStudySeconds.value++;
      if (elapsedStudySeconds.value % 5 === 0) saveSessionState();
      return;
    }

    if (remainingSeconds.value > 0) {
      remainingSeconds.value--;
      if (remainingSeconds.value % 5 === 0) saveSessionState();
    } else {
      finalizeExam();
    }
  }, 1000);
}

function beginNewAttempt(sel: RunSelection) {
  const subset = buildQuestionSubset(sel);
  mode.value = sel.mode;
  runType.value = sel.runType;
  runUnitId.value = sel.unitId;
  runLabel.value = subset.label;
  deletedPolicy.value = sel.deletedPolicy;
  activeQuestions.value = subset.qs;
  activeDurationSeconds.value = subset.duration;

  currentIdx.value = 0;
  remainingSeconds.value = subset.duration;
  elapsedStudySeconds.value = 0;
  answers.value = {};
  visited.value = subset.qs[0] ? { [subset.qs[0].id]: true } : {};
  markedForReview.value = [];
  timeSpentPerQuestion.value = {};
  studyRevealed.value = {};
  finalAttempt.value = null;
  removeSavedSession(props.paper.slug);
  hasSavedSession.value = false;
  phase.value = 'running';
  startTimer();
  saveSessionState();
}

function retakeFromReport(newMode: 'exam' | 'study') {
  beginNewAttempt({
    mode: newMode,
    runType: runType.value,
    unitId: runUnitId.value,
    deletedPolicy: deletedPolicy.value,
  });
}

function backToBriefing() {
  stopTimer();
  phase.value = 'instructions';
  hasSavedSession.value = !!loadSavedSession(props.paper.slug);
}

function resumeSavedSession() {
  const saved = loadSavedSession(props.paper.slug);
  if (!saved) {
    beginNewAttempt({ mode: 'exam', runType: 'full', deletedPolicy: 'grace' });
    return;
  }
  const byId = new Map(props.paper.questions.map((q) => [q.id, q]));
  const restoredQs = (saved.questionIds ?? [])
    .map((id) => byId.get(id))
    .filter((q): q is ExamQuestion => !!q);

  activeQuestions.value = restoredQs.length > 0 ? restoredQs : props.paper.questions;
  mode.value = saved.mode;
  runType.value = saved.runType ?? 'full';
  runUnitId.value = saved.runUnitId;
  runLabel.value = saved.runLabel ?? defaultFullLabel.value;
  deletedPolicy.value = saved.deletedPolicy ?? 'grace';
  activeDurationSeconds.value = saved.activeDurationSeconds ?? props.paper.durationSeconds;

  currentIdx.value = Math.min(saved.currentIdx ?? 0, activeQuestions.value.length - 1);
  remainingSeconds.value = saved.remainingSeconds;
  elapsedStudySeconds.value = Math.max(
    0,
    activeDurationSeconds.value - (saved.remainingSeconds ?? activeDurationSeconds.value)
  );
  answers.value = saved.answers;
  visited.value = saved.visited;
  markedForReview.value = saved.markedForReview;
  timeSpentPerQuestion.value = saved.timeSpentPerQuestion;
  studyRevealed.value = saved.studyRevealed;
  phase.value = 'running';
  startTimer();
}

function viewLastReport() {
  if (!lastCompletedAttempt.value) return;
  const byId = new Map(props.paper.questions.map((q) => [q.id, q]));
  const restoredQs = (lastCompletedAttempt.value.questionIds ?? [])
    .map((id) => byId.get(id))
    .filter((q): q is ExamQuestion => !!q);
  if (restoredQs.length > 0) activeQuestions.value = restoredQs;
  mode.value = lastCompletedAttempt.value.mode;
  runLabel.value = lastCompletedAttempt.value.runLabel;
  deletedPolicy.value = lastCompletedAttempt.value.deletedPolicy ?? 'grace';
  finalAttempt.value = lastCompletedAttempt.value;
  phase.value = 'results';
}

function goToQuestion(idx: number) {
  if (idx < 0 || idx >= activeQuestions.value.length) return;
  currentIdx.value = idx;
  const q = activeQuestions.value[idx];
  if (q) visited.value[q.id] = true;
  showPaletteDrawer.value = false;
  saveSessionState();
}

function selectOption(optionIdx: number) {
  const q = currentQuestion.value;
  if (!q) return;
  answers.value[q.id] = optionIdx;
  saveSessionState();
}

function clearResponse() {
  const q = currentQuestion.value;
  if (!q) return;
  answers.value[q.id] = null;
  saveSessionState();
}

function toggleMarkForReview(advance = false) {
  const q = currentQuestion.value;
  if (!q) return;
  const idx = markedForReview.value.indexOf(q.id);
  if (idx === -1) markedForReview.value.push(q.id);
  else if (!advance) markedForReview.value.splice(idx, 1);
  saveSessionState();
  if (advance && currentIdx.value < activeQuestions.value.length - 1) {
    goToQuestion(currentIdx.value + 1);
  }
}

function saveAndNext() {
  if (currentIdx.value < activeQuestions.value.length - 1) {
    goToQuestion(currentIdx.value + 1);
  } else {
    showSubmitModal.value = true;
  }
}

function revealStudyAnswer() {
  const q = currentQuestion.value;
  if (q) studyRevealed.value[q.id] = true;
}

function finalizeExam() {
  stopTimer();
  showSubmitModal.value = false;
  const used =
    mode.value === 'study'
      ? elapsedStudySeconds.value
      : Math.max(0, activeDurationSeconds.value - remainingSeconds.value);
  const record = evaluateAttempt(
    props.paper.slug,
    props.paper.title,
    runLabel.value,
    activeQuestions.value,
    props.paper.marksPerCorrect,
    props.paper.negativeMarkPerWrong,
    activeDurationSeconds.value,
    answers.value,
    markedForReview.value,
    timeSpentPerQuestion.value,
    used,
    mode.value,
    deletedPolicy.value
  );
  removeSavedSession(props.paper.slug);
  hasSavedSession.value = false;
  saveAttemptRecord(record);
  lastCompletedAttempt.value = record;
  finalAttempt.value = record;
  phase.value = 'results';
}

function handleKeydown(e: KeyboardEvent) {
  if (phase.value !== 'running' || showSubmitModal.value) return;
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

  const key = e.key.toLowerCase();
  if (key === '1' || key === 'a') selectOption(0);
  else if (key === '2' || key === 'b') selectOption(1);
  else if (key === '3' || key === 'c') selectOption(2);
  else if (key === '4' || key === 'd') selectOption(3);
  else if ((key === '5' || key === 'e') && currentQuestion.value && currentQuestion.value.options.length > 4) {
    selectOption(4);
  }
  else if (key === 'arrowright' || key === 'n') saveAndNext();
  else if (key === 'arrowleft' || key === 'p') goToQuestion(currentIdx.value - 1);
  else if (key === 'm') toggleMarkForReview(false);
}

watch(currentIdx, (newIdx) => {
  const q = activeQuestions.value[newIdx];
  if (q) visited.value[q.id] = true;
});

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  hasSavedSession.value = !!loadSavedSession(props.paper.slug);
  const match = loadAttemptHistory().find((a) => a.paperSlug === props.paper.slug);
  if (match) lastCompletedAttempt.value = match;
});

onBeforeUnmount(() => {
  stopTimer();
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <ExamInstructions
    v-if="phase === 'instructions'"
    :paper="paper"
    :has-saved-session="hasSavedSession"
    :last-completed-attempt="lastCompletedAttempt"
    @start="beginNewAttempt"
    @resume="resumeSavedSession"
    @view-last="viewLastReport"
  />

  <div v-else-if="phase === 'running' && currentQuestion" class="flex min-h-[calc(100vh-4rem)] flex-col bg-slate-100">
    <ExamHeader
      :title="`${paper.title} · ${runLabel}`"
      :mode="mode"
      :current-question-number="currentIdx + 1"
      :total-questions="activeQuestions.length"
      :remaining-seconds="remainingSeconds"
      :total-duration-seconds="activeDurationSeconds"
      :elapsed-study-seconds="elapsedStudySeconds"
      @open-palette="showPaletteDrawer = true"
      @request-submit="showSubmitModal = true"
    />

    <div class="mx-auto flex w-full max-w-7xl flex-1 gap-5 px-4 py-5 sm:px-6">
      <QuestionViewer
        :question="currentQuestion"
        :display-number="currentIdx + 1"
        :selected-option="answers[currentQuestion.id]"
        :is-marked="markedForReview.includes(currentQuestion.id)"
        :is-study-mode="mode === 'study'"
        :is-study-revealed="!!studyRevealed[currentQuestion.id]"
        :is-official-paper="isOfficialPaper"
        :time-spent-seconds="timeSpentPerQuestion[currentQuestion.id] ?? 0"
        :is-first="currentIdx === 0"
        :is-last="currentIdx === activeQuestions.length - 1"
        @select-option="selectOption"
        @clear-response="clearResponse"
        @mark-next="toggleMarkForReview(true)"
        @prev="goToQuestion(currentIdx - 1)"
        @next="saveAndNext"
        @reveal-study="revealStudyAnswer"
      />

      <aside class="hidden w-80 shrink-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:block">
        <QuestionPalette
          :questions="activeQuestions"
          :current-idx="currentIdx"
          :answers="answers"
          :marked-for-review="markedForReview"
          :visited="visited"
          :stats="paletteStats"
          @jump="goToQuestion"
          @submit="showSubmitModal = true"
        />
      </aside>
    </div>

    <div v-if="showPaletteDrawer" class="fixed inset-0 z-50 flex justify-end bg-slate-950/50 lg:hidden">
      <div class="h-full w-80 max-w-[85vw] bg-white p-4 shadow-xl">
        <QuestionPalette
          :questions="activeQuestions"
          :current-idx="currentIdx"
          :answers="answers"
          :marked-for-review="markedForReview"
          :visited="visited"
          :stats="paletteStats"
          is-drawer
          @jump="goToQuestion"
          @close="showPaletteDrawer = false"
          @submit="
            showPaletteDrawer = false;
            showSubmitModal = true;
          "
        />
      </div>
    </div>

    <SubmitExamModal
      v-if="showSubmitModal"
      :mode="mode"
      :total-answered="paletteStats.totalAnswered"
      :total-questions="activeQuestions.length"
      :marked-count="paletteStats.marked + paletteStats.answeredMarked"
      :remaining-seconds="remainingSeconds"
      :elapsed-study-seconds="elapsedStudySeconds"
      @cancel="showSubmitModal = false"
      @confirm="finalizeExam"
    />
  </div>

  <ExamResultsReport
    v-else-if="phase === 'results' && finalAttempt"
    :paper="paper"
    :questions="activeQuestions"
    :attempt="finalAttempt"
    @retake="retakeFromReport"
    @back-to-briefing="backToBriefing"
  />
</template>
