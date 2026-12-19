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
  video?: string
  big?:  string
}
</script>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

/**
 * Плитка правого бенто на главной — тот же язык, что у плиток «Каталога»
 * (CatalogCategories.astro): фото на всю площадь с затемнением снизу
 * (или графит --color-graphite), название, одна фраза, ссылка текстом со
 * стрелкой. Вся плитка — одна ссылка: ::after у .hb-link растянут на неё.
 * wide — широкая плитка над парой квадратных.
 */
const props = defineProps<{ tile: Tile; wide?: boolean }>()
const video = ref<HTMLVideoElement>()
const ready = ref(false)
const paused = ref(false)
let visible = false
let cleanup: (() => void) | undefined

function syncVideo() {
  const el = video.value
  if (!el || !props.tile.video) return
  if (!visible || document.hidden || paused.value) {
    el.pause()
    return
  }
  if (!el.hasAttribute('src')) el.src = props.tile.video
  el.muted = true
  el.play().catch(error => {
    // Scrolling away can interrupt a pending play request.
    if (error.name !== 'AbortError') ready.value = false
  })
}

onMounted(() => {
  const el = video.value
  if (!el || !('IntersectionObserver' in window)) return
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string }
  }).connection
  if (connection?.saveData || connection?.effectiveType === '2g' || connection?.effectiveType === 'slow-2g') return

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let pending: number | undefined
  const stop = () => {
    window.clearTimeout(pending)
    visible = false
    syncVideo()
  }
  // Avoid fetching the clip for a sliver of the tile or a quick scroll past it.
  const threshold = 0.35
  const observer = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1]
    if (motion.matches || entry.intersectionRatio < threshold) return stop()
    window.clearTimeout(pending)
    const start = () => {
      visible = true
      syncVideo()
    }
    if (el.hasAttribute('src')) start()
    else pending = window.setTimeout(start, 200)
  }, { threshold })
  const observe = () => {
    if (!motion.matches) {
      observer.observe(el)
      return
    }
    observer.disconnect()
    stop()
    ready.value = false
    paused.value = false
  }
  if (document.readyState === 'complete') observe()
  else window.addEventListener('load', observe, { once: true })
  motion.addEventListener('change', observe)
  document.addEventListener('visibilitychange', syncVideo)
  cleanup = () => {
    window.clearTimeout(pending)
    observer.disconnect()
    window.removeEventListener('load', observe)
    motion.removeEventListener('change', observe)
    document.removeEventListener('visibilitychange', syncVideo)
  }
})
onUnmounted(() => cleanup?.())
</script>

<template>
  <div
    class="hb-tile relative isolate rounded-2xl sm:rounded-3xl lg:h-full"
    :class="[
      tile.video ? 'overflow-clip' : 'overflow-hidden',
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
    <video
      v-if="tile.video"
      ref="video"
      class="hb-img hb-video"
      :class="{ 'is-ready': ready }"
      muted loop playsinline preload="none" aria-hidden="true"
      @playing="ready = true"
      @error="ready = false"
    />
    <button
      v-if="ready" type="button" class="btn btn-ghost btn-icon hb-motion"
      :aria-label="paused ? 'Продолжить видео' : 'Приостановить видео'"
      @click="paused = !paused; syncVideo()"
    >
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path :d="paused ? 'M4 2v12l10-6Z' : 'M3 2h3v12H3zm7 0h3v12h-3z'" />
      </svg>
    </button>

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
.hb-video {
  pointer-events: none;
  opacity: 0;
  transition: opacity 300ms ease, transform 700ms var(--ease-out);
}
.hb-video.is-ready { opacity: 1; }
.hb-motion {
  position: absolute;
  top: .75rem;
  right: .75rem;
  z-index: 1;
  --btn-bg: rgb(24 24 26 / .65);
  --btn-hover-bg: var(--color-graphite);
  --btn-line: transparent;
}
/* Затемнение как у плиток «Каталога»: плотное внизу, где текст */
.hb-tile--photo::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(to top, rgb(0 0 0 / 0.8) 0%, rgb(0 0 0 / 0.4) 45%, rgb(0 0 0 / 0) 78%);
}
.hb-tile:has(.hb-video.is-ready)::before {
  background: linear-gradient(to top, rgb(0 0 0 / .85), rgb(0 0 0 / .6) 48%, transparent 85%);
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
