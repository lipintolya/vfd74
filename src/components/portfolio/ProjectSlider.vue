<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import GalleryControls from './GalleryControls.vue'

const props = defineProps<{ images: string[]; ratios?: number[]; title?: string }>()
const current = ref(0)
const zoom = ref<HTMLButtonElement>()
const dialog = ref<HTMLDialogElement>()
const strip = ref<HTMLElement>()
const multiple = computed(() => props.images.length > 1)
const caption = computed(() => `Фото ${current.value + 1} из ${props.images.length}`)
const alt = computed(() => props.title ? `${props.title} — ${caption.value}` : caption.value)
function step(delta: number) {
  current.value = (current.value + delta + props.images.length) % props.images.length
}

watch(current, index => {
  const row = strip.value
  const thumb = row?.children[index] as HTMLElement | undefined
  if (!row || !thumb) return
  if (row.contains(document.activeElement)) thumb.focus({ preventScroll: true })
  // Only scroll the thumbnail strip, even while the dialog is open.
  row.scrollLeft = thumb.offsetLeft + (thumb.offsetWidth - row.clientWidth) / 2
  row.scrollTop = thumb.offsetTop + (thumb.offsetHeight - row.clientHeight) / 2
})

let previousOverflow: string | undefined
function open() {
  dialog.value?.showModal()
  previousOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
}
function unlock() {
  if (previousOverflow === undefined) return
  document.body.style.overflow = previousOverflow
  previousOverflow = undefined
}
function onClose() {
  unlock()
  zoom.value?.focus({ preventScroll: true })
}
onBeforeUnmount(unlock)

let start: Touch | undefined
function onStart(e: TouchEvent) {
  start = e.touches.length === 1 ? e.touches[0] : undefined
}
function onEnd(e: TouchEvent) {
  const end = e.changedTouches[0]
  if (!start || !end || !multiple.value) return
  const dx = start.clientX - end.clientX
  const dy = start.clientY - end.clientY
  start = undefined
  if (Math.abs(dx) > Math.max(40, Math.abs(dy))) step(dx > 0 ? 1 : -1)
}
</script>

<template>
  <div v-if="images.length" class="gallery" :class="{ 'project-gallery': ratios, multiple }"
    :style="ratios && { '--ratio': ratios[current], '--widest': Math.max(...ratios) }"
    role="group" aria-label="Фотогалерея" @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
    <div class="stage" @touchstart.passive="onStart" @touchend.passive="onEnd">
      <button type="button" class="zoom" ref="zoom" :aria-label="`Увеличить фото ${current + 1}`" @click="open">
        <img :src="images[current]" :alt="alt" decoding="async" fetchpriority="high" />
        <span class="expand">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d="M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6"/>
          </svg>
        </span>
      </button>
      <GalleryControls v-if="multiple" :current="current" :total="images.length" @step="step" />
    </div>
    <div v-if="multiple" ref="strip" class="thumbnails">
      <button v-for="(img, i) in images" :key="i" type="button" :aria-current="i === current ? 'true' : undefined"
        :aria-label="`Фото ${i + 1}`" @click="current = i">
        <img :src="img" alt="" loading="lazy" decoding="async" />
      </button>
    </div>
    <dialog ref="dialog" :aria-label="caption" @close="onClose" @click.self="dialog?.close()"
      @touchstart.passive="onStart" @touchend.passive="onEnd">
      <button type="button" class="btn btn-ghost btn-icon close" aria-label="Закрыть" @click="dialog?.close()">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
      <img :src="images[current]" :alt="alt" decoding="async" />
      <GalleryControls v-if="multiple" :current="current" :total="images.length" inverse @step="step" />
    </dialog>
  </div>
</template>

<style scoped>
.gallery {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: .75rem;
  --height: clamp(22rem, 76svh, 46rem);
}
.stage {
  position: relative;
  container-type: inline-size;
  background: var(--color-graphite);
  color: white;
  border-radius: var(--radius-card);
  overflow: hidden;
  aspect-ratio: 4 / 3;
}
.project-gallery .stage {
  width: min(100%, calc(var(--height) * var(--ratio)));
  aspect-ratio: var(--ratio);
  place-self: start center;
}
.zoom { display: block; width: 100%; height: 100%; cursor: zoom-in; }
.zoom:focus-visible { outline: .1875rem solid white; outline-offset: -.375rem; }
.zoom img { width: 100%; height: 100%; object-fit: contain; }
.expand {
  position: absolute;
  top: .875rem;
  right: .875rem;
  background: rgb(24 24 26 / .65);
  padding: .875rem;
  border-radius: 50%;
}
.expand svg { width: 1.125rem; height: 1.125rem; }
.stage .controls {
  position: absolute;
  bottom: .75rem;
  left: 50%;
  transform: translateX(-50%);
  background: rgb(24 24 26 / .8);
  border-radius: var(--radius-btn);
  padding: .25rem;
}
.thumbnails {
  position: relative;
  display: flex;
  overflow: auto;
  gap: .5rem;
  padding: .125rem;
  scrollbar-width: thin;
}
.thumbnails button {
  width: 4.25rem;
  height: 4.25rem;
  flex: none;
  border-radius: var(--radius-sm);
  padding: .1875rem;
  cursor: pointer;
}
.thumbnails button[aria-current] { box-shadow: inset 0 0 0 .125rem var(--color-graphite); }
.thumbnails button:focus-visible { outline-offset: 0; }
.thumbnails img { width: 100%; height: 100%; object-fit: cover; border-radius: .625rem; }
@media (width >= 40rem) {
  .project-gallery {
    --strip: 0rem;
    width: min(100%, 42rem, calc(var(--height) * var(--widest) + var(--strip)));
    margin-inline: auto;
  }
  .project-gallery.multiple {
    --strip: 5.75rem;
    grid-template-columns: calc(var(--strip) - .75rem) minmax(0, 1fr);
  }
  .project-gallery .thumbnails {
    grid-area: 1 / 1;
    flex-direction: column;
    contain: size;
  }
  .project-gallery .thumbnails button { height: 5.25rem; }
}
dialog {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100dvh;
  container-type: inline-size;
  max-width: none;
  max-height: none;
  margin: 0;
  border: none;
  padding: 4.5rem .75rem;
  background: var(--color-graphite);
  color: white;
}
dialog[open] { display: grid; place-items: center; grid-template: minmax(0,1fr) / minmax(0,1fr); }
dialog img { max-width: 100%; max-height: 100%; object-fit: contain; }
.close { position: absolute; right: 1rem; top: .75rem; }
dialog .controls { position: absolute; bottom: .75rem; }
</style>
