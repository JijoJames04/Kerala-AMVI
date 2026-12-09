<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'slate' | 'blue' | 'emerald' | 'amber' | 'rose' | 'purple' | 'navy';
    size?: 'sm' | 'md';
  }>(),
  {
    variant: 'slate',
    size: 'sm',
  }
);

const variantClasses: Record<string, string> = {
  slate: 'bg-slate-100 text-slate-700',
  blue: 'bg-blue-50 text-blue-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-100 text-amber-800',
  rose: 'bg-rose-100 text-rose-700',
  purple: 'bg-purple-100 text-purple-800',
  navy: 'bg-slate-900 text-white',
};
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full font-semibold"
    :class="[
      variantClasses[variant],
      size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs',
    ]"
  >
    <slot />
  </span>
</template>
