<script setup lang="ts">
import { computed, ref } from 'vue';
import { Archive, Check, Copy, Download, FileCode2, Loader2, Search } from '@lucide/vue';
import BaseBadge from '@/components/common/BaseBadge.vue';
import type { VaultFileMeta } from '@/types/exam';

const PREVIEW_CHUNK = 600;

const props = defineProps<{
  files: VaultFileMeta[];
  paperCount: number;
  unitCount: number;
}>();

const initialCache: Record<string, string> = {};
for (const f of props.files) {
  if (f.initialContent) initialCache[f.name] = f.initialContent;
}

const contentCache = ref<Record<string, string>>(initialCache);
const activeFileName = ref<string>(props.files[0]?.name ?? '');
const loadingFile = ref<boolean>(false);
const visibleLineLimit = ref<number>(PREVIEW_CHUNK);
const fullRawMode = ref<boolean>(false);
const categoryFilter = ref<'all' | 'papers' | 'units' | 'index'>('all');
const searchQuery = ref('');
const copied = ref(false);
const statusToast = ref('');

const filteredFiles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return props.files.filter((f) => {
    const isUnit = f.name.startsWith('AMVI-U');
    const isIndexOrFull = f.name === 'AMVI-00-README.md' || f.name === 'AMVI-Full-All-Papers.md';
    const isPaper = !isUnit && !isIndexOrFull;

    if (categoryFilter.value === 'papers' && !isPaper) return false;
    if (categoryFilter.value === 'units' && !isUnit) return false;
    if (categoryFilter.value === 'index' && !isIndexOrFull) return false;

    if (!q) return true;
    return f.name.toLowerCase().includes(q) || f.tag.toLowerCase().includes(q);
  });
});

const currentFile = computed(
  () => props.files.find((f) => f.name === activeFileName.value) ?? filteredFiles.value[0] ?? props.files[0]
);

const currentContent = computed(() => {
  const f = currentFile.value;
  return f ? (contentCache.value[f.name] ?? '') : '';
});

const previewLines = computed(() => {
  const lines = currentContent.value ? currentContent.value.split('\n') : [];
  if (fullRawMode.value || lines.length <= visibleLineLimit.value) {
    return { lines, truncatedCount: 0, totalLines: lines.length };
  }
  return {
    lines: lines.slice(0, visibleLineLimit.value),
    truncatedCount: lines.length - visibleLineLimit.value,
    totalLines: lines.length,
  };
});

async function ensureLoaded(f: VaultFileMeta): Promise<string> {
  if (contentCache.value[f.name]) return contentCache.value[f.name];
  loadingFile.value = true;
  try {
    const res = await fetch(f.url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    contentCache.value = { ...contentCache.value, [f.name]: text };
    return text;
  } catch {
    return 'Failed to load file preview. Use the .md download button above.';
  } finally {
    loadingFile.value = false;
  }
}

async function selectFile(name: string) {
  activeFileName.value = name;
  visibleLineLimit.value = PREVIEW_CHUNK;
  fullRawMode.value = false;
  copied.value = false;
  statusToast.value = '';
  const target = props.files.find((f) => f.name === name);
  if (target) {
    await ensureLoaded(target);
  }
}

function showToast(msg: string) {
  statusToast.value = msg;
  setTimeout(() => {
    if (statusToast.value === msg) statusToast.value = '';
  }, 3500);
}

async function copyCurrent() {
  if (!currentFile.value) return;
  try {
    const text = await ensureLoaded(currentFile.value);
    await navigator.clipboard.writeText(text);
    copied.value = true;
    showToast(`${currentFile.value.name} copied to clipboard`);
    setTimeout(() => (copied.value = false), 2000);
  } catch {
    showToast('Copy failed — please select text manually.');
  }
}

function triggerDownloadUrl(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function downloadAllIndividually() {
  if (
    typeof window !== 'undefined' &&
    props.files.length > 5 &&
    !window.confirm(
      `This will start ${props.files.length} separate .md downloads (tip: use Download ALL as .zip instead). Continue?`
    )
  ) {
    return;
  }
  props.files.forEach((f, idx) => {
    setTimeout(() => triggerDownloadUrl(f.url, f.name), idx * 300);
  });
  showToast(`Downloading ${props.files.length} .md files individually...`);
}

function lineClass(line: string): string {
  if (line.startsWith('# ')) return 'font-bold text-amber-300';
  if (line.startsWith('## ')) return 'font-bold text-sky-300';
  if (line.startsWith('### ')) return 'font-semibold text-white';
  if (line.startsWith('**Answer: X')) return 'font-semibold text-amber-400';
  if (line.startsWith('**Answer:')) return 'font-semibold text-emerald-400';
  if (line.startsWith('> ')) return 'text-purple-300';
  if (line.startsWith('_Source')) return 'italic text-slate-400';
  return 'text-slate-300';
}
</script>

<template>
  <div class="space-y-5">
    <!-- Sticky Action & Filter Toolbar -->
    <div class="sticky top-2 z-20 space-y-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur-xs">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <a
            href="/vault-files/AMVI-MD-Question-Bank.zip"
            download="AMVI-MD-Question-Bank.zip"
            class="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-blue-800 sm:text-sm"
          >
            <Archive class="h-4 w-4" />
            Download ALL {{ files.length }} .md (.zip)
          </a>
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
            @click="downloadAllIndividually"
          >
            <Download class="h-4 w-4" />
            Download Individually ({{ files.length }})
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
            @click="copyCurrent"
          >
            <Check v-if="copied" class="h-4 w-4 text-emerald-600" />
            <Copy v-else class="h-4 w-4" />
            {{ copied ? 'Copied!' : 'Copy Current File' }}
          </button>
        </div>

        <div v-if="statusToast" class="text-xs font-semibold text-emerald-700">
          {{ statusToast }}
        </div>
      </div>

      <div class="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-wrap gap-1.5 text-xs">
          <button
            v-for="tab in [
              { id: 'all', label: `All Files (${files.length})` },
              { id: 'papers', label: `Mock Papers (${paperCount})` },
              { id: 'units', label: `Units (${unitCount})` },
              { id: 'index', label: 'README & Full Pack (2)' },
            ]"
            :key="tab.id"
            type="button"
            class="rounded-full px-3 py-1 font-semibold transition"
            :class="
              categoryFilter === tab.id
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            "
            @click="categoryFilter = tab.id as typeof categoryFilter"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="relative w-full sm:w-64">
          <Search class="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            v-model="searchQuery"
            type="search"
            aria-label="Filter Markdown files"
            placeholder="Filter by filename or unit..."
            class="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-500 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <!-- Mobile / Tablet Quick File Jump -->
      <div class="lg:hidden">
        <label for="mobileVaultSelect" class="sr-only">Select Markdown file to preview</label>
        <select
          id="mobileVaultSelect"
          :value="currentFile?.name"
          class="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
          @change="selectFile(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="f in filteredFiles" :key="f.name" :value="f.name">
            {{ f.name }} — {{ f.tag }} ({{ f.sizeKb }})
          </option>
        </select>
      </div>
    </div>

    <!-- Split Viewer -->
    <div class="grid gap-5 lg:grid-cols-12">
      <!-- File Selector List (valid sibling buttons, zero nested button semantics) -->
      <aside
        aria-label="Markdown files list"
        class="psc-scroll hidden gap-2 lg:col-span-4 lg:flex lg:max-h-[72vh] lg:flex-col lg:overflow-y-auto lg:pr-1"
      >
        <div
          v-if="filteredFiles.length === 0"
          class="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-600"
        >
          No files match "{{ searchQuery }}".
        </div>

        <div
          v-for="f in filteredFiles"
          :key="f.name"
          class="flex items-center justify-between gap-2 rounded-xl border p-2.5 transition"
          :class="
            currentFile?.name === f.name
              ? 'border-blue-600 bg-blue-50/80 shadow-2xs'
              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
          "
        >
          <button
            type="button"
            class="min-w-0 flex-1 text-left"
            @click="selectFile(f.name)"
          >
            <div class="truncate font-mono text-xs font-bold text-slate-900">{{ f.name }}</div>
            <div class="mt-0.5 truncate text-[11px] text-slate-600">{{ f.tag }} · {{ f.sizeKb }}</div>
          </button>
          <a
            :href="f.url"
            :download="f.name"
            :aria-label="`Download ${f.name}`"
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-500 hover:text-blue-700"
          >
            <Download class="h-3.5 w-3.5" />
          </a>
        </div>
      </aside>

      <!-- Markdown Preview Pane -->
      <section v-if="currentFile" class="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1522] shadow-md lg:col-span-8">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#131e31] px-4 py-3 text-white">
          <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <FileCode2 class="h-4 w-4 shrink-0 text-amber-400" />
            <span class="break-all font-mono text-xs font-bold text-amber-300 sm:text-sm">
              {{ currentFile.name }}
            </span>
            <BaseBadge variant="slate" class="!border !border-slate-600 !bg-slate-800 !text-slate-200">
              {{ currentFile.sizeKb }} · {{ currentFile.lineCount }} lines
            </BaseBadge>
          </div>
          <div class="flex shrink-0 items-center gap-2">
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              @click="copyCurrent"
            >
              <Copy class="h-3.5 w-3.5" />
              {{ copied ? 'Copied!' : 'Copy' }}
            </button>
            <a
              :href="currentFile.url"
              :download="currentFile.name"
              class="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              <Download class="h-3.5 w-3.5" />
              .md
            </a>
          </div>
        </div>

        <div v-if="loadingFile" class="flex items-center gap-2 p-6 font-mono text-xs text-slate-300">
          <Loader2 class="h-4 w-4 animate-spin text-amber-400" />
          Loading {{ currentFile.name }}...
        </div>

        <template v-else>
          <pre
            v-if="fullRawMode"
            class="psc-scroll max-h-[68vh] overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200 whitespace-pre-wrap break-words sm:p-5"
          >{{ currentContent }}</pre>
          <pre
            v-else
            class="psc-scroll max-h-[68vh] overflow-auto p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words sm:p-5"
          ><template v-for="(line, i) in previewLines.lines" :key="i"><span :class="lineClass(line)">{{ line }}</span>{{ '\n' }}</template></pre>

          <div
            v-if="previewLines.truncatedCount > 0"
            class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#131e31] px-4 py-2.5 text-xs text-slate-300"
          >
            <span>
              Showing {{ previewLines.lines.length }} of {{ previewLines.totalLines }} lines (syntax highlighted).
            </span>
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                class="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1 font-semibold text-slate-200 hover:bg-slate-700"
                @click="visibleLineLimit += PREVIEW_CHUNK"
              >
                Load +{{ Math.min(PREVIEW_CHUNK, previewLines.truncatedCount) }} lines
              </button>
              <button
                type="button"
                class="rounded-lg bg-amber-500 px-3 py-1 font-bold text-slate-950 hover:bg-amber-400"
                @click="fullRawMode = true"
              >
                Show all {{ previewLines.totalLines }} lines (fast view)
              </button>
            </div>
          </div>
        </template>
      </section>
    </div>
  </div>
</template>
