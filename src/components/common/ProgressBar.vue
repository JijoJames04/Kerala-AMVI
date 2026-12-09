<script setup lang="ts">
withDefaults(
  defineProps<{
    percent: number;
    tone?: 'emerald' | 'amber' | 'rose' | 'blue';
  }>(),
  {
    tone: 'blue',
  }
);

const barColors: Record<string, string> = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  blue: 'bg-blue-600',
};
</script>

<template>
  <div class="h-2 w-full overflow-hidden rounded-full bg-slate-200">
    <div
      class="h-full rounded-full transition-all duration-300"
      :class="barColors[tone]"
      :style="{ width: `${percent <= 0 ? 0 : Math.max(4, Math.min(100, percent))}%` }"
    />
  </div>
</template>
