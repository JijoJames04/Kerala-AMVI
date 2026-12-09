<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    subtext?: string;
    tone?: 'slate' | 'emerald' | 'blue' | 'rose' | 'purple';
    centered?: boolean;
  }>(),
  {
    tone: 'slate',
    centered: false,
  }
);

const toneBg: Record<string, string> = {
  slate: 'bg-slate-50 border-slate-200 text-slate-900',
  emerald: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  blue: 'bg-blue-50 border-blue-200 text-blue-900',
  rose: 'bg-rose-50 border-rose-200 text-rose-800',
  purple: 'bg-purple-50 border-purple-200 text-purple-900',
};

const toneLabel: Record<string, string> = {
  slate: 'text-slate-500',
  emerald: 'text-emerald-700',
  blue: 'text-blue-700',
  rose: 'text-rose-700',
  purple: 'text-purple-700',
};
</script>

<template>
  <div class="rounded-xl border p-3.5" :class="[toneBg[tone], centered && 'text-center']">
    <div class="text-xs font-medium" :class="toneLabel[tone]">{{ label }}</div>
    <div class="mt-0.5 font-mono text-xl font-bold">{{ value }}</div>
    <div v-if="subtext" class="mt-0.5 text-[11px] opacity-75">{{ subtext }}</div>
  </div>
</template>
