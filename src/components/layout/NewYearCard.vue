<script setup lang="ts">
import { ref } from 'vue'
import { FOCUS } from '../../lib/header-nav'

defineProps<{ upcoming: boolean }>()
const wishes = [
  'Пусть за вашей дверью всегда ждут тепло, уют и любимые люди.',
  'Пусть в новом году чаще звонят в дверь те, по кому вы скучали.',
  'Пусть дома пахнет мандаринами, а за столом хватает места всем друзьям.',
  'Желаем почаще просыпаться без будильника и завтракать всей семьёй.',
  'Пусть в новом году откроется дверь, в которую вы давно мечтали войти.',
  'Желаем найти своё место у окна, где так хорошо читать и мечтать.',
  'Пусть спонтанная поездка станет любимой историей этого года.',
  'Желаем здоровья вам и тем, чьи голоса вы узнаёте с первого слова.',
  'Пусть по вечерам на кухне слышится смех, а по утрам пахнет кофе.',
  'Желаем смелости сделать первый шаг к тому, что давно откладывали.',
  'Пусть в семейном альбоме появится много новых любимых снимков.',
  'Желаем вам друзей, с которыми даже поход за хлебом — приключение.',
  'Пусть в этом году у вас появится ключ от дома вашей мечты.',
  'Желаем чаще слышать от близких простое и важное «я рядом».',
  'Пусть найдётся время и на большие планы, и на снежки во дворе.',
  'Желаем однажды проснуться и понять, что давняя мечта сбылась.',
  'Пусть любимая песня зазвучит по радио в самый подходящий момент.',
  'Желаем, чтобы в новом году хватало сил на всё, что вам по душе.',
  'Пусть старый друг позвонит как раз в тот день, когда вы о нём вспомните.',
  'Желаем долгих зимних прогулок и горячего чая из любимой кружки.',
  'Пусть в вашем доме появится традиция, которую полюбит вся семья.',
  'Желаем встретить человека, который вдохновит вас на новое дело.',
  'Пусть после каждой поездки будет особенно приятно вернуться домой.',
  'Желаем проводить больше вечеров за разговорами до полуночи.',
  'Пусть в календаре появится дата встречи, о которой вы давно мечтали.',
  'Желаем найти дома уголок для любимого увлечения.',
  'Пусть через год вы с улыбкой вспомните, как всё начиналось.',
]
const wish = ref(Math.floor(Math.random() * wishes.length))
const dialog = ref<HTMLDialogElement>()
const trigger = ref<HTMLButtonElement>()
</script>

<template>
  <button
    ref="trigger"
    type="button"
    class="ornament relative size-11 shrink-0 cursor-pointer rounded-full"
    :class="FOCUS"
    aria-label="Шар пожеланий — открыть новогоднюю открытку"
    title="Открыть новогоднюю открытку"
    aria-haspopup="dialog"
    @click="dialog?.showModal()"
  >
    <span class="bauble" aria-hidden="true">
      <img src="/svg/new-year/ornament.svg" alt="" width="44" height="68" />
    </span>
    <span class="ornament-label absolute left-1/2 -translate-x-1/2 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap">
      Шар пожеланий
    </span>
  </button>

  <dialog
    ref="dialog"
    class="postcard m-auto rounded-3xl bg-white text-center text-fg"
    aria-labelledby="new-year-title"
    aria-describedby="new-year-wish"
    @click.self="dialog?.close()"
    @close="trigger?.focus({ preventScroll: true })"
  >
    <div class="relative">
      <div :key="wish" class="scene relative overflow-hidden" aria-hidden="true">
        <span
          v-for="i in 28" :key="i"
          class="absolute rounded-full bg-white"
          :style="{
            left: (i * 37) % 100 + '%',
            width: 2 + i % 3 + 'px',
            animationDelay: (i % 7) * 0.19 + 's',
            animationDuration: 2.2 + (i % 5) * 0.3 + 's',
          }"
        />
      </div>
      <button type="button" class="btn btn-ghost btn-icon absolute top-3 right-3"
        aria-label="Закрыть открытку" @click="dialog?.close()">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 6l12 12M6 18L18 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      <div class="px-5 pt-4 pb-7 sm:px-8">
        <p id="new-year-title" class="t-h3 font-(family-name:--font-display)">{{ upcoming ? 'С наступающим!' : 'С Новым годом!' }}</p>
        <p id="new-year-wish" class="mt-3 min-h-[4.5em] text-balance leading-normal text-body" aria-live="polite">
          {{ wishes[wish] }}
        </p>
        <button type="button" class="btn btn-primary mt-5" @click="wish = (wish + 1) % wishes.length">
          Ещё пожелание
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.bauble {
  position: absolute;
  top: -1.125rem;
  left: 0;
  width: 100%;
  transform-origin: top center;
  pointer-events: none;
}
.ornament-label {
  top: calc(50% + var(--header-bar) / 2 - .625rem);
  line-height: 1.25rem;
  background: #fff8e9;
  border: 1px solid #e3c18c;
  color: #543b24;
}
.postcard {
  width: min(26rem, 100% - 2rem);
  max-height: calc(100dvh - 2rem);
  overscroll-behavior: contain;
}
.postcard::backdrop { background: rgb(18 17 20 / 60%); }
:global(body:has(.postcard[open])) { overflow: hidden; }
.scene {
  aspect-ratio: 2 / 1;
  background: var(--color-graphite) url('/svg/new-year/home.svg') center / cover;
}
.scene span { top: -5px; aspect-ratio: 1; }

@media (prefers-reduced-motion: no-preference) {
  .bauble { animation: swing 1.6s ease-out; transition: rotate .3s ease-out; }
  .ornament:is(:hover, :focus-visible) .bauble { rotate: 9deg; }
  .bauble::after {
    content: '';
    position: absolute;
    inset: 39% 12.5% auto;
    aspect-ratio: 1;
    border-radius: 50%;
    background: linear-gradient(115deg, transparent 40%, #fff9dc80, transparent 60%) 100% 0 / 300% 100%;
    animation: glint 2.4s ease-in-out 2;
  }
  .ornament:is(:hover, :focus-visible) .bauble::after {
    animation: none;
    background-position: 0 0;
    transition: background-position .9s ease-in-out;
  }
  .postcard[open] .scene span { animation-name: snow; animation-timing-function: linear; }
}
@keyframes glint {
  50%, 100% { background-position: 0 0; }
}
@keyframes swing {
  0%, 100% { transform: rotate(0); }
  20% { transform: rotate(13deg); }
  50% { transform: rotate(-9deg); }
  75% { transform: rotate(4deg); }
}
@keyframes snow {
  50% { transform: translate(10px, 6rem); }
  100% { transform: translate(-4px, 14rem); }
}
</style>
