<script lang="ts">
export interface Tile {
  id:    string
  href:  string
  title: string
  /** Одна короткая фраза под названием */
  fact:  string
  cta:   string
  /** Фото-плитка; без img — графитовая с крупной подписью `big` */
  img?:  { src: string; srcset: string; sizes: string; width: number; height: number }
  big?:  string
}
</script>

<script setup lang="ts">
/**
 * Плитка правого бенто на главной — тот же язык, что у плиток «Каталога»
 * (CatalogCategories.astro): фото на всю площадь с затемнением снизу
 * (или графит --color-graphite), название, одна фраза, ссылка текстом со
 * стрелкой. Вся плитка — одна ссылка: ::after у .hb-link растянут на неё.
 * wide — широкая плитка над парой квадратных.
 */
defineProps<{ tile: Tile; wide?: boolean }>()
</script>

<template>
  <div
    class="hb-tile relative isolate overflow-hidden rounded-2xl sm:rounded-3xl lg:h-full"
    :class="[
      wide ? 'hb-tile--wide' : 'aspect-4/5 sm:aspect-square lg:aspect-auto',
      tile.img ? 'hb-tile--photo' : 'hb-tile--plain',
    ]"
  >
    <img
      v-if="tile.img"
      :src="tile.img.src"
      :srcset="tile.img.srcset"
      :sizes="tile.img.sizes"
      :width="tile.img.width"
      :height="tile.img.height"
      alt=""
      loading="lazy"
      decoding="async"
      class="hb-img"
      aria-hidden="true"
    />

    <div class="hb-body" :class="{ 'hb-body--wide': wide }">
      <p v-if="tile.big" class="hb-big">{{ tile.big }}</p>
      <div>
        <p class="hb-title">{{ tile.title }}</p>
        <p class="hb-fact">{{ tile.fact }}</p>
        <a class="hb-link" :href="tile.href">
          <span class="hb-action flex lg:hidden">
            <span>{{ tile.cta }}</span>
            <svg class="btn-arrow-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="hidden items-center gap-1.5 lg:inline-flex">
            Смотреть
            <svg class="btn-arrow-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="sr-only"> — {{ tile.title }}</span>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hb-tile {
  container-type: inline-size;
  color: #fff;
}
.hb-tile--photo { background: #27272a; }  /* zinc-800 — пока грузится фото */
.hb-tile--plain { background: var(--color-graphite); }

.hb-img {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 700ms var(--ease-out);
}
/* Затемнение как у плиток «Каталога»: плотное внизу, где текст */
.hb-tile--photo::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(to top, rgb(0 0 0 / 0.8) 0%, rgb(0 0 0 / 0.4) 45%, rgb(0 0 0 / 0) 78%);
}

.hb-body {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: 100%;
  padding: 1rem;
}
@media (width >= 40rem) {
  .hb-body { padding: 1.5rem; }
}
/* Графитовая: крупная подпись прямо над текстом, а не у верхнего края —
   на высокой плитке между ними оставался пустой провал */
.hb-tile--plain .hb-body { gap: 1.25rem; }

.hb-big {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2rem, 1.1vw + 1.4rem, 3rem);
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}

/* Размер названия растёт с шириной экрана: узкая плитка 235px на 1440
   и 370px на 1920 */
.hb-title {
  margin: 0;
  font-family: var(--font-display);  /* как у h1–h3 сайта; у <p> по умолчанию шрифт текста */
  font-size: clamp(0.9375rem, 0.35vw + 0.75rem, 1.25rem);
  font-weight: 500;
  line-height: 1.25;
  letter-spacing: -0.01em;
  text-wrap: balance;
}
.hb-body--wide .hb-title {
  font-size: clamp(1.0625rem, 0.5vw + 0.85rem, 1.5rem);
  letter-spacing: -0.015em;
}
.hb-fact {
  margin: 0.375rem 0 0;
  font-size: var(--text-step-0);
  line-height: 1.4;
  color: rgb(255 255 255 / 0.8);
}
@media (width >= 40rem) {
  .hb-fact { font-size: var(--text-step-1); }
}

.hb-link {
  display: inline-flex;
  max-width: 100%;
  font-size: var(--text-step-1);
  font-weight: 600;
  color: #fff;
  text-decoration: none;
}
@media (width < 64rem) {
  .hb-tile--wide {
    border-radius: 1.25rem;
  }
  .hb-tile--wide::before { background: var(--tile-shade); }
  .hb-body--wide {
    padding: var(--tile-padding);
    height: auto;
    min-height: clamp(19rem, 68.75cqi, 25rem);
    overflow-wrap: anywhere;
  }
  .hb-body--wide .hb-title {
    font-size: var(--text-step-4);
    line-height: 1.2;
    letter-spacing: -0.02em;
  }
  .hb-body--wide .hb-fact {
    margin-top: 0.5rem;
    font-size: var(--text-step-1);
    line-height: 1.45;
  }
  .hb-link { display: flex; }
}
@media (width >= 64rem) {
  .hb-link { margin-top: 1rem; }
}
.hb-link::after {
  content: '';
  position: absolute;
  inset: 0;
}
.hb-link:focus-visible { outline: none; }
.hb-tile:has(.hb-link:focus-visible) {
  outline: 0.125rem solid var(--color-accent-hover);
  outline-offset: 0.1875rem;
}

@media (hover: hover) {
  .hb-tile:hover .hb-img { transform: scale(1.03); }
}
@media (hover: hover) and (width >= 64rem) and (prefers-reduced-motion: no-preference) {
  .hb-tile:hover .btn-arrow-icon { transform: translateX(0.1875rem); }
}
@media (prefers-reduced-motion: reduce) {
  .hb-img { transition: none; }
  .hb-tile:hover .hb-img { transform: none; }
}
</style>
