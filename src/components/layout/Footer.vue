<script setup lang="ts">
import { ref, onMounted, onUnmounted, useTemplateRef } from 'vue'
import { companyLegalInfo, holidayLink } from '../../lib/contacts-data'
import SalonMap from '../ui/SalonMap.vue'

/* ============================================================
   Data
   ============================================================ */
const { director, requisites, workingHours, activity } = companyLegalInfo

const CONTACTS = {
  phones:  companyLegalInfo.contacts.phone,
  email:   companyLegalInfo.contacts.email,
  address: companyLegalInfo.address.legal,
}

/* Собственная тёмная карта окрестностей салона — компонент SalonMap
   (геометрия OpenStreetMap из src/lib/salon-map.ts: один кешируемый SVG
   вместо iframe Яндекс Карт; метка и карточка — живой HTML поверх). */
const MAP_STREET = companyLegalInfo.address.legal.replace(/^г\.\s*[^,]+,\s*/, '')
const MAP_LINK = companyLegalInfo.address.routeUrl

/* ============================================================
   Legal modal
   ============================================================ */
const isModalOpen  = ref(false)
const legalTrigger = useTemplateRef<HTMLButtonElement>('legalTriggerEl')
const legalPanel   = useTemplateRef<HTMLDivElement>('legalPanelEl')

const openModal = () => {
  isModalOpen.value = true
  document.body.style.overflow = 'hidden'
  // Фокус внутрь модала после рендера
  requestAnimationFrame(() => {
    legalPanel.value
      ?.querySelector<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])')
      ?.focus()
  })
}

const closeModal = () => {
  isModalOpen.value = false
  document.body.style.overflow = ''
  legalTrigger.value?.focus()   // возвращаем фокус на триггер
}

/* ============================================================
   Developer modal — контакты разработчика сайта
   ============================================================ */
const isDevModalOpen = ref(false)
const devTrigger = useTemplateRef<HTMLButtonElement>('devTriggerEl')
const devPanel    = useTemplateRef<HTMLDivElement>('devPanelEl')

const DEV_CONTACTS = {
  email:    'ttolyalipin@gmail.com',
  github:   'https://github.com/lipintolya',
}

/* ── Живой замер Core Web Vitals текущей страницы (в модалке разработчика) ──
   Не маркетинговые цифры, а реальные значения из Performance API браузера
   посетителя: сайт сам себе портфолио. Метрика, которую браузер не
   поддерживает (Safari/Firefox — без layout-shift и т.п.), просто не
   показывается — никаких заглушек и выдуманных значений.
   Пороги «хорошо» — официальные Core Web Vitals (web.dev). */
interface Vital { key: string; label: string; abbr: string; value: string; good: boolean }
const vitals = ref<Vital[]>([])
const VITAL_ORDER = ['ttfb', 'fcp', 'lcp', 'cls']
let vitalObservers: PerformanceObserver[] = []

const fmtMs = (ms: number) =>
  ms < 1000 ? `${Math.round(ms)} мс` : `${(ms / 1000).toFixed(1).replace('.', ',')} с`

const measureVitals = () => {
  const found: Record<string, Vital> = {}
  const publish = () => {
    vitals.value = VITAL_ORDER.map(k => found[k]).filter((v): v is Vital => Boolean(v))
  }

  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (nav && nav.responseStart > 0) {
    found.ttfb = { key: 'ttfb', label: 'Ответ сервера', abbr: 'TTFB', value: fmtMs(nav.responseStart), good: nav.responseStart <= 800 }
  }
  const fcp = performance.getEntriesByName('first-contentful-paint')[0]
  if (fcp) {
    found.fcp = { key: 'fcp', label: 'Первая отрисовка', abbr: 'FCP', value: fmtMs(fcp.startTime), good: fcp.startTime <= 1800 }
  }
  publish()

  const supported = PerformanceObserver.supportedEntryTypes ?? []
  if (supported.includes('largest-contentful-paint')) {
    const obs = new PerformanceObserver((list) => {
      const last = list.getEntries().at(-1)
      if (!last) return
      found.lcp = { key: 'lcp', label: 'Основной контент', abbr: 'LCP', value: fmtMs(last.startTime), good: last.startTime <= 2500 }
      publish()
    })
    obs.observe({ type: 'largest-contentful-paint', buffered: true })
    vitalObservers.push(obs)
  }
  if (supported.includes('layout-shift')) {
    let cls = 0
    const setCls = () => {
      found.cls = { key: 'cls', label: 'Стабильность макета', abbr: 'CLS', value: cls.toFixed(2).replace('.', ','), good: cls <= 0.1 }
      publish()
    }
    setCls() // сдвигов могло не быть вовсе — тогда честный 0
    const obs = new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
        if (!e.hadRecentInput) cls += e.value
      }
      setCls()
    })
    obs.observe({ type: 'layout-shift', buffered: true })
    vitalObservers.push(obs)
  }
}

const stopVitals = () => {
  vitalObservers.forEach(o => o.disconnect())
  vitalObservers = []
}

/* Реальный стек этого сайта (package.json) — не список «умею всё». */
const DEV_STACK = ['Astro', 'Vue 3', 'TypeScript', 'Tailwind CSS', 'Supabase']
const DEV_SERVICES = [
  'Сайты и веб-сервисы',
  'Мобильные приложения',
  'Боты',
  'Автоматизация аналитики и бизнес-процессов',
  'SEO-основа и подключение CRM',
]

const openDevModal = () => {
  isDevModalOpen.value = true
  document.body.style.overflow = 'hidden'
  measureVitals()
  requestAnimationFrame(() => {
    devPanel.value
      ?.querySelector<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])')
      ?.focus()
  })
}

const closeDevModal = () => {
  isDevModalOpen.value = false
  stopVitals()
  document.body.style.overflow = ''
  devTrigger.value?.focus()
}

/* Общий keydown/фокус-ловушка на оба модала — открыт максимум один
   за раз (оба триггера — обычные кнопки в одном футере), поэтому
   достаточно проверить, какой сейчас активен, и применить ловушку
   к его панели. */
const onKeydown = (e: KeyboardEvent) => {
  const activePanel = isModalOpen.value ? legalPanel.value : isDevModalOpen.value ? devPanel.value : null
  if (!activePanel) return

  if (e.key === 'Escape') {
    e.preventDefault()
    if (isModalOpen.value) closeModal()
    else closeDevModal()
    return
  }

  if (e.key === 'Tab') {
    const focusable = Array.from(
      activePanel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    )
    if (!focusable.length) return
    const first = focusable[0]!
    const last  = focusable[focusable.length - 1]!
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus()
    }
  }
}

onMounted(()  => window.addEventListener('keydown', onKeydown))
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
  stopVitals()
})
</script>

<template>
  <footer id="footer" class="scroll-mt-(--header-height) bg-graphite text-white" aria-label="Подвал сайта">
    <div class="container footer-body text-step-1">
      <div class="footer-grid grid gap-8 py-9 sm:grid-cols-2 lg:py-12">
        <div>
          <a href="/" class="flex w-fit items-center gap-3 text-step-3 font-semibold tracking-tight"
            aria-label="ВФД на Кашириных — главная">
            <img src="/svg/logo.svg" alt="" width="44" height="44" class="shrink-0 invert" />
            Двери на Кашириных
          </a>
          <p class="mt-4 max-w-xs leading-relaxed text-pretty text-white/70">
            Фирменный салон Владимирской фабрики дверей в Челябинске с&nbsp;{{ activity.founded }}&nbsp;года.
          </p>
          <address class="mt-3 flex flex-col items-start not-italic">
            <a v-for="phone in CONTACTS.phones" :key="phone.raw" :href="`tel:${phone.raw}`"
              class="footer-link text-step-3 font-medium tabular-nums">
              {{ phone.label }}
            </a>
            <a :href="`mailto:${CONTACTS.email}`" class="footer-link text-white/75">{{ CONTACTS.email }}</a>
          </address>
          <div class="mt-2 flex flex-wrap gap-x-6">
            <a v-for="social in companyLegalInfo.socialMedia" :key="social.name"
              :href="social.url" target="_blank" rel="noopener noreferrer"
              :aria-label="`${social.label} (открывается в новой вкладке)`"
              class="btn btn-text-inverse">
              <img :src="social.lightIcon" alt="" width="22" height="22" />
              {{ social.label }}
            </a>
          </div>
        </div>

        <div class="flex flex-col items-start">
          <p class="flex min-h-11 items-center text-step-3 font-semibold">Адрес салона</p>
          <p class="mt-4 leading-relaxed text-pretty">{{ CONTACTS.address }}</p>
          <p class="mt-1 text-white/70">{{ companyLegalInfo.address.entrance }}</p>
          <div class="my-4">
            <p class="leading-relaxed text-white/80" data-regular-hours>
              <span v-for="line in workingHours.shortDisplay.split(', ')" :key="line" class="block">{{ line }}</span>
            </p>
            <a :href="holidayLink" class="btn btn-text-inverse" data-holiday-only>График в праздники →</a>
          </div>
          <a :href="MAP_LINK" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-split mt-auto">
            <span class="btn-label">Построить маршрут</span>
            <svg class="btn-arrow-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </a>
        </div>
        <SalonMap
          variant="dark"
          :href="MAP_LINK"
          label="Открыть карту с расположением салона на Яндекс Картах (открывается в новой вкладке)"
          title="ВФД на Кашириных"
          :subtitle="MAP_STREET"
          class="min-h-56 rounded-3xl border border-white/10 sm:col-span-2 lg:col-span-1"
        />
      </div>

      <div class="footer-grid grid gap-6 border-y border-white/15 py-6 lg:py-8">
        <div>
          <p class="mb-2 font-semibold">Продавец</p>
          <p class="leading-relaxed text-white/80">ИП {{ director.fullName }}</p>
          <p class="mt-1 text-step-0 leading-relaxed text-white/65">
            <span class="mr-3 inline-block">ИНН {{ requisites.inn }}</span>
            <span class="inline-block">ОГРНИП {{ requisites.ogrnip }}</span>
          </p>
          <button ref="legalTriggerEl" type="button" class="btn btn-text-inverse"
            aria-haspopup="dialog" :aria-expanded="isModalOpen" @click="openModal">
            Правовая информация
          </button>
        </div>
        <div class="lg:col-span-2">
          <p class="mb-2 font-semibold">Условия покупки</p>
          <p class="max-w-[80ch] leading-relaxed text-pretty text-white/75">{{ companyLegalInfo.purchaseTerms }}</p>
          <nav aria-label="Покупателям" class="mt-2 flex flex-col items-start gap-x-6 sm:flex-row sm:flex-wrap">
            <a href="/contacts/#purchase" class="footer-link">Покупка, обмен и возврат</a>
            <a href="/dostavka-montazh-po-rayonam/" class="footer-link">Доставка и монтаж по районам</a>
            <a href="/promo-archive/" class="footer-link">Архив акций</a>
          </nav>
        </div>
      </div>

      <div class="grid items-center justify-items-start gap-x-5 py-5 text-step-0 text-white/70 max-[86rem]:pr-14 sm:grid-cols-2 min-[66rem]:flex min-[66rem]:justify-between">
        <span class="mb-2 sm:mb-0">© 2026–2027 ВФД на Кашириных</span>
        <a href="/privacy/" class="footer-link">Политика конфиденциальности</a>
        <button type="button" data-analytics-settings aria-controls="cookie-banner" class="btn btn-text-inverse btn-sm">
          Настройки аналитики
        </button>
        <button ref="devTriggerEl" type="button" class="btn btn-text-inverse btn-sm"
          aria-haspopup="dialog" :aria-expanded="isDevModalOpen" @click="openDevModal">
          <span>Разработка и дизайн — Анатолий&nbsp;Липин</span>
        </button>
      </div>
    </div>

    <!-- ── Legal modal ── -->
    <Transition name="modal">
      <div
        v-if="isModalOpen"
        class="fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        role="presentation"
        @click="closeModal"
      >
        <div
          ref="legalPanelEl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-title"
          class="relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto overscroll-contain rounded-3xl bg-white p-6 text-body sm:p-8"
          @click.stop
        >
          <button type="button" class="btn btn-icon btn-outline absolute right-4 top-4"
            aria-label="Закрыть окно правовой информации" @click="closeModal">
            <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>

          <h2 id="legal-title" class="t-h2 pr-12 text-graphite">Правовая информация</h2>
          <div class="mt-6 space-y-5 text-step-1 leading-relaxed">
            <div>
              <h3 class="mb-2 font-semibold text-graphite">Продавец</h3>
              <p>{{ companyLegalInfo.fullName }}</p>
              <p class="flex flex-wrap gap-x-4">
                <span>ИНН {{ requisites.inn }}</span>
                <span>ОГРНИП {{ requisites.ogrnip }}</span>
              </p>
              <p class="text-pretty">{{ CONTACTS.address }}</p>
              <div class="mt-1 flex flex-wrap gap-x-5">
                <a v-for="phone in CONTACTS.phones" :key="phone.raw" :href="`tel:${phone.raw}`" class="btn btn-text">
                  {{ phone.label }}
                </a>
                <a :href="`mailto:${CONTACTS.email}`" class="btn btn-text">{{ CONTACTS.email }}</a>
                <a :href="companyLegalInfo.contacts.website" class="btn btn-text">
                  {{ companyLegalInfo.contacts.website.replace('https://', '') }}
                </a>
              </div>
            </div>
            <div class="border-t border-border pt-5">
              <h3 class="mb-2 font-semibold text-graphite">Условия покупки</h3>
              <p>{{ companyLegalInfo.purchaseTerms }}</p>
              <a href="/contacts/#purchase" class="btn btn-text" @click="closeModal">Покупка, обмен и возврат →</a>
            </div>
            <div class="border-t border-border pt-5">
              <h3 class="mb-2 font-semibold text-graphite">Авторские права</h3>
              <p>
                Права на фотографии, тексты и дизайн принадлежат их правообладателям.
                Для использования материалов получите разрешение, если оно требуется законом.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ── Developer modal ──
         Тёмная карточка в тон футеру, из которого открывается. Главный
         аргумент — не слова, а сам сайт: живой замер Core Web Vitals
         этой страницы в браузере посетителя. Дальше — факты (опыт,
         образование, стек, направления) и контакты. На мобильном —
         bottom sheet (удобно большим пальцем), на ПК — по центру. -->
    <Transition name="dev-modal">
      <div
        v-if="isDevModalOpen"
        class="fixed inset-0 z-100 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
        role="presentation"
        @click="closeDevModal"
      >
        <div
          ref="devPanelEl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dev-modal-title"
          class="dev-panel relative w-full max-w-md overflow-hidden rounded-t-3xl bg-graphite text-white ring-1 ring-white/10 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.8)] sm:rounded-3xl"
          @click.stop
        >
          <button
            type="button"
            class="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-white/70 transition-colors duration-200 hover:bg-white/15 hover:text-white"
            aria-label="Закрыть окно разработчика"
            @click="closeDevModal"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>

          <div class="max-h-[88dvh] overflow-y-auto overscroll-contain px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pt-6 sm:max-h-[85vh] sm:px-7 sm:pb-7 sm:pt-7">

            <!-- Хват-полоска bottom sheet (только мобильный) -->
            <div class="mx-auto -mt-2 mb-4 h-1 w-10 rounded-full bg-white/15 sm:hidden" aria-hidden="true" />

            <!-- Шапка -->
            <div class="flex items-center gap-4 pr-10">
              <img
                src="/renders/about/avatar-al-2-160.webp"
                alt="Анатолий Липин"
                width="160"
                height="160"
                loading="lazy"
                decoding="async"
                class="h-16 w-16 shrink-0 rounded-2xl object-cover ring-1 ring-white/10"
              />
              <div class="min-w-0">
                <h3 id="dev-modal-title" class="m-0 text-xl font-medium tracking-tight text-white">Анатолий Липин</h3>
                <p class="m-0 mt-0.5 text-sm text-white/55">Разработчик сайтов и сервисов</p>
              </div>
            </div>

            <!-- Главный аргумент: этот сайт -->
            <p class="m-0 mt-6 text-[0.9375rem] leading-relaxed text-white/80">
              Этот сайт — моя работа. Вот как он загрузился у вас:
            </p>

            <div v-if="vitals.length" class="mt-3 overflow-hidden rounded-2xl bg-graphite-card ring-1 ring-white/8">
              <dl class="m-0 grid grid-cols-2">
                <div
                  v-for="(v, i) in vitals"
                  :key="v.key"
                  class="px-4 py-3.5"
                  :class="[
                    i % 2 === 1 ? 'border-l border-white/8' : '',
                    i > 1 ? 'border-t border-white/8' : '',
                  ]"
                >
                  <dt class="m-0 text-xs text-white/50">
                    {{ v.label }} <span class="font-mono text-white/30">{{ v.abbr }}</span>
                  </dt>
                  <dd class="m-0 mt-1 flex items-baseline gap-2">
                    <span class="font-mono text-xl font-medium tabular-nums text-white">{{ v.value }}</span>
                    <span v-if="v.good" class="text-xs font-medium text-emerald-400">хорошо</span>
                  </dd>
                </div>
              </dl>
              <p class="m-0 border-t border-white/8 px-4 py-2.5 text-[0.6875rem] leading-snug text-white/40">
                Core Web Vitals этой страницы, измерены в вашем браузере прямо сейчас.
              </p>
            </div>

            <!-- Стек этого сайта -->
            <p class="m-0 mt-6 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-white/40">Стек этого сайта</p>
            <ul class="m-0 mt-2.5 flex list-none flex-wrap gap-1.5 p-0" role="list">
              <li
                v-for="tech in DEV_STACK"
                :key="tech"
                class="rounded-lg px-2.5 py-1 font-mono text-xs text-white/75 ring-1 ring-white/12"
              >{{ tech }}</li>
            </ul>

            <!-- Опыт и образование -->
            <div class="mt-6 grid grid-cols-[auto_1fr] gap-x-5 gap-y-4 border-t border-white/8 pt-5">
              <p class="m-0 font-mono text-2xl font-medium leading-none tabular-nums text-white">5+</p>
              <p class="m-0 self-center text-sm text-white/70">лет опыта в разработке</p>
              <p class="m-0 font-mono text-2xl font-medium leading-none text-white">ПМИ</p>
              <p class="m-0 text-sm leading-relaxed text-white/70">
                Прикладная математика и информатика — бакалавриат и магистратура,
                направление «Математическое моделирование и искусственный интеллект»
              </p>
            </div>

            <!-- Направления -->
            <p class="m-0 mt-6 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-white/40">Что разрабатываю</p>
            <ul class="m-0 mt-2 list-none p-0" role="list">
              <li
                v-for="item in DEV_SERVICES"
                :key="item"
                class="border-b border-white/8 py-2 text-sm text-white/80 last:border-b-0"
              >
                {{ item }}
              </li>
            </ul>

            <!-- Контакты -->
            <div class="mt-6 flex flex-col gap-2">
              <div class="grid grid-cols-2 gap-2">
                <a
                  :href="`mailto:${DEV_CONTACTS.email}`"
                  :title="DEV_CONTACTS.email"
                  :aria-label="`Написать на почту ${DEV_CONTACTS.email}`"
                  class="flex h-11 items-center justify-center rounded-full text-sm font-medium text-white/80 ring-1 ring-white/15 transition-colors duration-200 hover:bg-white/8 hover:text-white"
                >Почта</a>
                <a
                  :href="DEV_CONTACTS.github"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex h-11 items-center justify-center rounded-full text-sm font-medium text-white/80 ring-1 ring-white/15 transition-colors duration-200 hover:bg-white/8 hover:text-white"
                >GitHub</a>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Transition>

  </footer>
</template>

<style scoped>
@media (width >= 64rem) {
  .footer-grid { grid-template-columns: 1fr 1fr 1.4fr; column-gap: 2.5rem; }
}
.footer-link {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  padding-block: .5rem;
  border-radius: .25rem;
}
.footer-link:hover { color: white; }
.footer-body a:focus-visible { outline: 2px solid white; outline-offset: 3px; }
@media (scripting: none) {
  .footer-body button { display: none; }
}

/* Модалка разработчика: на мобильном выезжает снизу (bottom sheet),
   на ПК — лёгкий подъём с прозрачностью. */
.dev-modal-enter-active,
.dev-modal-leave-active {
  transition: opacity 220ms ease;
}
.dev-modal-enter-active .dev-panel,
.dev-modal-leave-active .dev-panel {
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}
.dev-modal-enter-from,
.dev-modal-leave-to {
  opacity: 0;
}
.dev-modal-enter-from .dev-panel,
.dev-modal-leave-to .dev-panel {
  transform: translateY(100%);
}
@media (min-width: 640px) {
  .dev-modal-enter-from .dev-panel,
  .dev-modal-leave-to .dev-panel {
    transform: translateY(12px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .dev-modal-enter-active .dev-panel,
  .dev-modal-leave-active .dev-panel {
    transition: none;
  }
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 200ms ease, transform 200ms ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
/* Модальное окно тоже анимируем — лёгкий scale */
.modal-enter-from :deep(.bg-white),
.modal-leave-to   :deep(.bg-white) {
  transform: scale(0.97);
}
.modal-enter-active :deep(.bg-white),
.modal-leave-active :deep(.bg-white) {
  transition: transform 200ms ease;
}
@media (prefers-reduced-motion: reduce) {
  .modal-enter-active, .modal-leave-active,
  .modal-enter-active :deep(.bg-white), .modal-leave-active :deep(.bg-white) {
    transition: none;
  }
}
</style>
