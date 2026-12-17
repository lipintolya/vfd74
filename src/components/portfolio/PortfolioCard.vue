<script setup lang="ts">
import type { PortfolioCardData } from '../../lib/portfolio'

defineProps<{
  work: PortfolioCardData
  featured?: boolean
  eager?: boolean
}>()
</script>

<template>
  <a :href="`/portfolio/${work.id}/`" class="project" :class="{ featured }">
    <div class="frame">
      <img
        :src="`/renders/portfolio/${work.id}-640.webp`"
        :srcset="`/renders/portfolio/${work.id}-640.webp 640w, /renders/portfolio/${work.id}.webp 1080w`"
        :sizes="featured
          ? '(min-width: 64rem) min(24vw, 22rem), (min-width: 40rem) 42vw, 80vw'
          : '(min-width: 64rem) min(24vw, 22rem), (min-width: 44rem) 33vw, 48vw'"
        alt="" width="640" height="853" :loading="eager ? 'eager' : 'lazy'" decoding="async"
      />
      <span class="count">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
          <path d="M4 19a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2Z" />
          <circle cx="12" cy="12" r="4" />
        </svg>
        {{ work.count }} фото
      </span>
    </div>
    <div class="caption">
      <component :is="featured ? 'h3' : 'h2'" class="t-h3">{{ work.title }}</component>
      <p>{{ work.detail }}</p>
      <div class="installation">
        <span>Монтаж <time :datetime="work.date">{{ work.dateLabel }}</time></span>
        <span class="btn btn-icon" :class="featured ? 'btn-light' : 'btn-primary'" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
      </div>
    </div>
  </a>
</template>

<style scoped>
.project {
  display: grid;
  grid-template-rows: auto 1fr;
  height: 100%;
  color: var(--color-ink);
  overflow-wrap: anywhere;
  border-radius: var(--radius-card);
}
.featured { background: var(--color-graphite); color: white; }
.frame {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: min(3vw, var(--radius-card));
  background: var(--color-border);
}
.featured .frame { border-radius: var(--radius-card) var(--radius-card) 0 0; }
.frame img { width: 100%; height: 100%; object-fit: cover; }
.count {
  position: absolute;
  bottom: clamp(.5rem, 2vw, 1rem);
  left: clamp(.5rem, 2vw, 1rem);
  display: flex;
  align-items: center;
  gap: .375rem;
  padding: .375rem .75rem;
  font-size: .8125rem;
  font-weight: 600;
  color: white;
  border-radius: var(--radius-btn);
  background: rgb(24 24 26 / .8);
}
.count svg { width: 1rem; height: 1rem; }
.caption {
  display: grid;
  grid-template-rows: auto 1fr auto;
  row-gap: .375rem;
  padding-top: 1rem;
}
.featured .caption { padding: clamp(1rem, 1.65vw, 1.5rem); }
.t-h3 { color: inherit; font-size: clamp(var(--text-step-2), 1.55vw, 1.25rem); text-wrap: balance; }
.caption p {
  font-size: var(--text-step-1);
  line-height: 1.45;
  color: var(--color-body);
  text-wrap: balance;
}
.featured p { color: rgb(255 255 255 / .75); }
.installation {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: .5rem;
  margin-top: .625rem;
  padding-top: .75rem;
  border-top: thin solid var(--color-border);
  font-size: .8125rem;
  line-height: 1.5;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.installation time { white-space: nowrap; }
.featured .installation { border-color: rgb(255 255 255 / .2); }
@supports (grid-template-rows: subgrid) {
  /* Share image, title, description and footer tracks with adjacent cards. */
  .project, .caption {
    grid-template-rows: subgrid;
    grid-row: span 4;
    row-gap: 0;
  }
  .project { height: auto; }
  .caption { grid-row: span 3; }
  .caption p { margin-top: .375rem; }
}
.caption svg { transform: rotate(-45deg); }
.project:focus-visible { outline: .1875rem solid var(--color-graphite); outline-offset: .1875rem; }
@media (width < 44rem) {
  .caption { padding-top: .75rem; }
  .project:not(.featured) .installation .btn { display: none; }
  .caption p { margin-top: .25rem; font-size: var(--text-step-0); }
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .caption svg { transition: transform 260ms var(--ease-out); }
  .project:hover .caption svg { transform: rotate(0); }
  .frame img { transition: transform 600ms var(--ease-out); }
  .project:hover img { transform: scale(1.025); }
}
</style>
