<script setup lang="ts">
defineProps<{ current: number; total: number; inverse?: boolean }>()
defineEmits<{ step: [delta: number] }>()
</script>

<template>
  <div class="controls">
    <button
      v-for="delta in [-1, 1]" :key="delta" type="button" class="btn btn-icon"
      :class="inverse ? 'btn-ghost' : 'btn-light'"
      :aria-label="delta < 0 ? 'Предыдущее фото' : 'Следующее фото'"
      @click="$emit('step', delta)"
    >
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
    <span aria-live="polite" aria-atomic="true">{{ current + 1 }} / {{ total }}</span>
  </div>
</template>

<style scoped>
.controls {
  display: flex;
  align-items: center;
  gap: .75rem;
  justify-content: center;
  font-variant-numeric: tabular-nums;
  font-size: var(--text-step-1);
  white-space: nowrap;
}
button { min-width: 2.75rem; min-height: 2.75rem; }
button:focus-visible { outline-offset: -.25rem; outline-color: currentColor; }
button:first-child svg { transform: rotate(180deg); }
button:last-of-type { order: 1; }
@container (width < 11rem) {
  .controls { gap: .25rem; }
  button { min-width: 2.25rem; padding: .5rem; }
}
</style>
