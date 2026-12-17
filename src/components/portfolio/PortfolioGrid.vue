<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { CATEGORY_LABELS, type WorkCategory } from '../../data/portfolio-works'
import type { PortfolioCardData } from '../../lib/portfolio'
import PortfolioCard from './PortfolioCard.vue'

const props = defineProps<{ works: PortfolioCardData[] }>()
const categories = (Object.keys(CATEGORY_LABELS) as WorkCategory[])
  .filter(key => props.works.some(work => work.categories.includes(key)))

type Filter = WorkCategory | 'all'
const active = ref<Filter>('all')
const mounted = ref(false)
const filtered = computed(() => {
  const key = active.value
  return key === 'all' ? props.works : props.works.filter(work => work.categories.includes(key))
})

const filters = [
  { key: 'all' as const, label: 'Все', count: props.works.length },
  ...categories.map(key => ({
    key, label: CATEGORY_LABELS[key],
    count: props.works.filter(work => work.categories.includes(key)).length,
  })),
]

// Preserve the selection when returning from a project without generating filter URLs.
onMounted(() => {
  const saved = history.state?.portfolioFilter
  if (categories.includes(saved)) active.value = saved
  mounted.value = true
})
function select(key: Filter) {
  active.value = key
  history.replaceState({ ...history.state, portfolioFilter: key }, '')
}
</script>

<template>
  <div class="portfolio">
    <div v-if="categories.length" class="filters" role="group" aria-label="Тип дверей">
      <button
        v-for="filter in filters" :key="filter.key" type="button"
        class="btn" :disabled="!mounted" :aria-pressed="active === filter.key"
        @click="select(filter.key)"
      >
        {{ filter.label }} <span>{{ filter.count }}</span>
      </button>
    </div>
    <p class="sr-only" role="status">Работ в подборке — {{ filtered.length }}</p>
    <ul class="works" role="list">
      <li v-for="(work, index) in filtered" :key="work.id">
        <PortfolioCard :work="work" :eager="index < 4" />
      </li>
    </ul>
    <p v-if="!filtered.length">Работ по этой категории пока нет.</p>
  </div>
</template>

<style scoped>
.portfolio { container-type: inline-size; }
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: .625rem;
  margin-bottom: clamp(1.5rem, 3vw, 2.5rem);
}
.filters button {
  --btn-hover-bg: var(--color-border);
  min-height: 2.875rem;
  overflow-wrap: anywhere;
}
.filters button[aria-pressed="true"] {
  --btn-bg: var(--color-graphite);
  --btn-fg: white;
  --btn-line: transparent;
  --btn-hover-bg: var(--btn-bg);
  --btn-hover-fg: white;
}
.filters span { opacity: .8; font-variant-numeric: tabular-nums; }
.works {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1.75rem, 3vw, 3rem) clamp(.75rem, 1.6vw, 1.5rem);
}
@media (width < 44rem) {
  .filters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .5rem; }
  .filters button { padding-inline: .5rem; gap: .375rem; font-size: var(--text-step-0); }
}
@media (width < 22rem) {
  .filters { grid-template-columns: auto minmax(0, 1fr); }
}
@container (width < 17rem) {
  .filters, .works { grid-template-columns: minmax(0, 1fr); }
}
@media (width >= 44rem) {
  .works { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (width >= 64rem) {
  .works { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@supports (grid-template-rows: subgrid) {
  .works > li {
    display: grid;
    grid-row: span 4;
    grid-template-rows: subgrid;
    row-gap: 0;
  }
}
</style>
