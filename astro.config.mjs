// @ts-check
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'astro/config';
import sitemap, { ChangeFreqEnum } from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import vue from '@astrojs/vue';
import markdoc from '@astrojs/markdoc';
import { createClient } from '@supabase/supabase-js';
import { cloudToLocal, localToPublicPath } from './src/lib/media-path.mjs';

/* ── Картинки для sitemap (xmlns:image) ────────────────────────────────
   serialize() ниже — чистый Node, import.meta.env тут недоступен (это
   Vite-фича для кода приложения), поэтому читаем .env вручную. Supabase-
   запрос на старте сборки — если упадёт (сеть/лимиты), просто не будет
   картинок в sitemap: try/catch не должен уронить всю сборку сайта, как
   уже случалось с getStaticPaths при обрыве связи с Supabase. */
/** @param {string} name */
function readEnvVar(name) {
  // На проде переменные заданы настоящим process.env (без физического
  // .env-файла в чекауте) — проверяем его первым.
  if (process.env[name]) return process.env[name]
  for (const file of ['.env.local', '.env']) {
    try {
      const content = readFileSync(new URL(file, import.meta.url), 'utf8')
      const match = content.match(new RegExp(`^${name}=(.*)$`, 'm'))
      if (match) return match[1].trim()
    } catch { /* файла нет — пробуем следующий */ }
  }
  return ''
}

/* Дублирует src/lib/slugify.ts — не импортируем .ts в конфиг намеренно,
   чтобы не тянуть неопределённость esbuild-резолвинга в критичный для
   сборки файл. При правке транслитерации — поправить оба места. */
/** @type {Readonly<Partial<Record<string, string>>>} */
const CYRILLIC_TO_LATIN = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
  и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
}
/** @param {string} input */
function slugify(input) {
  return input
    .trim()
    .toLowerCase()
    .split('')
    .map(char => CYRILLIC_TO_LATIN[char] ?? char)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
/** @typedef {{ id: string, name: string, seriesSlug: string }} ModelSlugSource */

/** @param {ModelSlugSource[]} models */
function buildModelSlugMap(models) {
  /** @type {Map<string, string>} */
  const baseSlugOf = new Map()
  /** @type {Map<string, number>} */
  const baseSlugCounts = new Map()
  for (const m of models) {
    const base = [slugify(m.name), m.seriesSlug].filter(Boolean).join('-')
    baseSlugOf.set(m.id, base)
    baseSlugCounts.set(base, (baseSlugCounts.get(base) ?? 0) + 1)
  }
  /** @type {Map<string, string>} */
  const slugMap = new Map()
  for (const [id, base] of baseSlugOf) {
    slugMap.set(id, (baseSlugCounts.get(base) ?? 0) > 1 ? `${base}-${id.slice(0, 6)}` : base)
  }
  return slugMap
}

/**
 * Фото из БД — облачные ссылки. В sitemap кладём тот адрес, под которым
 * фото реально отдаёт сайт: локальный /media/… (абсолютный), если файл есть
 * в public/media, иначе исходную облачную ссылку (как и на самой странице,
 * см. src/lib/media-resolve.ts).
 * @param {string} url
 */
function sitemapPhotoUrl(url) {
  const local = cloudToLocal(url)
  const rel = local === url ? null : localToPublicPath(local)
  return rel && existsSync(path.join(process.cwd(), 'public', rel)) ? `https://vfd74.ru${local}` : url
}

/**
 * @typedef {{
 *   photo_url: string | null,
 *   models: { id: string, name: string, series: { slug: string | null } | null } | null
 * }} ModelPhotoRow
 */

/**
 * slug модели → массив URL её фото (все цвета). Пусто при любой ошибке.
 * @returns {Promise<Map<string, string[]>>}
 */
async function fetchModelImages() {
  /** @type {Map<string, string[]>} */
  const map = new Map()
  try {
    const url = readEnvVar('PUBLIC_SUPABASE_URL')
    const key = readEnvVar('PUBLIC_SUPABASE_ANON_KEY')
    if (!url || !key) return map

    const supabase = createClient(url, key)
    const { data, error } = await supabase
      .from('model_colors')
      .select('photo_url, models ( id, name, series ( slug ) )')
    if (error || !data) return map

    /** @type {Map<string, string[]>} */
    const byModelId = new Map()
    /** @type {Map<string, ModelSlugSource>} */
    const modelMeta = new Map()
    // Both embeds follow foreign keys to one row. The schema-less client infers arrays.
    const rows = /** @type {ModelPhotoRow[]} */ (/** @type {unknown} */ (data))
    for (const row of rows) {
      const model = row.models
      if (!model || !row.photo_url) continue
      modelMeta.set(model.id, { id: model.id, name: model.name, seriesSlug: model.series?.slug ?? '' })
      const list = byModelId.get(model.id) ?? []
      const photo = sitemapPhotoUrl(row.photo_url)
      if (!list.includes(photo)) list.push(photo)
      byModelId.set(model.id, list)
    }

    const slugMap = buildModelSlugMap([...modelMeta.values()])
    for (const [id, images] of byModelId) {
      const slug = slugMap.get(id)
      if (slug) map.set(`https://vfd74.ru/models/${slug}/`, images)
    }
  } catch {
    return new Map()
  }
  return map
}

const modelImages = await fetchModelImages()

/** слаг статьи → дата последнего изменения для <lastmod> в sitemap
    (updatedDate, иначе publishDate из фронтматтера). Даты настоящие:
    статья с будущей publishDate в сборку не попадает вовсе
    (src/lib/articles.ts), так что «заранее» в sitemap ничего не уходит. */
function loadArticleDates() {
  /** @type {Map<string, string>} */
  const dates = new Map()
  try {
    const dir = path.join(process.cwd(), 'src/content/articles')
    for (const file of readdirSync(dir)) {
      if (!file.endsWith('.mdoc')) continue
      const text = readFileSync(path.join(dir, file), 'utf8')
      /** @param {string} key */
      const pick = (key) => text.match(new RegExp(`^${key}:\\s*['"]?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1]
      const date = pick('updatedDate') ?? pick('publishDate')
      if (date) dates.set(file.replace(/\.mdoc$/, ''), new Date(`${date}T00:00:00Z`).toISOString())
    }
  } catch {
    /* без lastmod sitemap остаётся валидным */
  }
  return dates
}

const articleDates = loadArticleDates()

// https://astro.build/config
export default defineConfig({
  site: 'https://vfd74.ru',

  /* Постоянные переадресации удалённых страниц (статическая сборка —
     HTML с мгновенным meta refresh + canonical на новый адрес). */
  redirects: {
    /* Старые служебные адреса из отчёта Google Search Console. */
    '/policy/':                                     '/privacy/',
    '/warranty/':                                   '/about/',

    /* Маршруты прежнего каталога: сохраняем накопленные сигналы и ведём
       пользователя на актуальную модель или серию, а не на главную. */
    '/catalog/strong-flex/innova/innova03c':         '/models/innova-03s-innova/',
    '/catalog/strong-flex/innova/innova03c Crystal Cloud':
      '/models/innova-03s-kristall-steklo-innova/',
    '/catalog/emalex/emalex/emalex33':               '/catalog/series/emalex-modern/',
    '/models/emaleks-33-satin-belyi-steklo-innova/':
      '/models/emaleks-33-satin-belyi-steklo-emalex-modern/',

    /* «Урбан 1» с чёрной кромкой был разбит в Supabase на две записи по
       цветам; бежевый перенесён в основную (98075687), лишняя запись
       9afc9b75 удалена — её адреса ведут на основную страницу модели. */
    '/models/urban-1-urban-9afc9b/':                 '/models/urban-1-urban-980756/',
    '/models/9afc9b75-148e-4c78-8bdd-5beb62d54308/':  '/models/urban-1-urban-980756/',
  },

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [
    vue(),
    markdoc(),
    sitemap({
      filter: (page) =>
        !/^\/(?:privacy|promo-archive)\/?$/.test(new URL(page).pathname) &&
        // Старые UUID-маршруты моделей остаются доступными (чтобы не 404'ить уже
        // проиндексированные ссылки), но в сайтмап должен попадать только
        // канонический слаг-адрес — иначе сайтмап задвоит каждую модель.
        !/\/models\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/?$/.test(page),
      serialize(item) {
        const u = item.url

        /* Картинки — модели (Supabase, см. fetchModelImages) и портфолио
           (путь детерминирован из слага, без БД). */
        /** @param {import('@astrojs/sitemap').SitemapItem} extra */
        const withImages = (extra) => {
          const images = modelImages.get(u)
          return images ? { ...extra, img: images.map(url => ({ url })) } : extra
        }
        const portfolioMatch = u.match(/\/portfolio\/([a-z0-9-]+)\/?$/)
        const portfolioImg = portfolioMatch
          ? { img: [{ url: `https://vfd74.ru/renders/portfolio/${portfolioMatch[1]}.webp` }] }
          : {}

        if (u === 'https://vfd74.ru/' || u === 'https://vfd74.ru') {
          return { ...item, changefreq: ChangeFreqEnum.WEEKLY, priority: 1.0 }
        }
        if (/\/(catalog|about|contacts|partitions|vhodnye-dveri|designers)\/?$/.test(u)) {
          return { ...item, changefreq: ChangeFreqEnum.WEEKLY, priority: 0.8 }
        }
        if (/\/catalog\/series(\/.+)?\/?$/.test(u)) {
          return { ...item, changefreq: ChangeFreqEnum.WEEKLY, priority: 0.8 }
        }
        // «Двери в наличии» — посадочная под «двери из наличия», наравне с каталогом.
        if (/\/catalog\/v-nalichii\/?$/.test(u)) {
          return { ...item, changefreq: ChangeFreqEnum.WEEKLY, priority: 0.8 }
        }
        if (/\/catalog\/dveri-[^/]+\/?$/.test(u)) {
          return { ...item, changefreq: ChangeFreqEnum.WEEKLY, priority: 0.8 }
        }
        // Лендинги по цвету, стилю, типу и цене (color-/style-categories.ts):
        // слаги кончаются на -dveri — одно правило вместо списка, чтобы новый
        // лендинг не выпадал в 0.6 (так было со skandinavskiy-dveri).
        if (/\/catalog\/[a-z-]+-dveri\/?$/.test(u)) {
          return { ...item, changefreq: ChangeFreqEnum.WEEKLY, priority: 0.8 }
        }
        if (/\/articles\/?$/.test(u)) {
          return { ...item, changefreq: ChangeFreqEnum.WEEKLY, priority: 0.7 }
        }
        const articleMatch = u.match(/\/articles\/([a-z0-9-]+)\/?$/)
        if (articleMatch) {
          const lastmod = articleDates.get(articleMatch[1])
          return { ...item, changefreq: ChangeFreqEnum.MONTHLY, priority: 0.7, ...(lastmod ? { lastmod } : {}) }
        }
        if (/\/portfolio\/?$/.test(u)) {
          return { ...item, changefreq: ChangeFreqEnum.WEEKLY, priority: 0.8 }
        }
        if (portfolioMatch) {
          return { ...item, changefreq: ChangeFreqEnum.MONTHLY, priority: 0.65, ...portfolioImg }
        }
        if (/\/models\/[a-z0-9-]+\/?$/.test(u)) {
          return withImages({ ...item, changefreq: ChangeFreqEnum.MONTHLY, priority: 0.6 })
        }
        return { ...item, changefreq: ChangeFreqEnum.MONTHLY, priority: 0.6 }
      },
    }),
  ]
});
