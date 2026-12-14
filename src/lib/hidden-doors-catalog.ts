/**
 * src/lib/hidden-doors-catalog.ts
 *
 * Скрытые двери «Секрет» в общем каталоге (/catalog/, страницы /models/…).
 *
 * Модели заведены в Supabase как обычные (серия sekret, покрытие
 * «Финиш-грунт» — scripts/sql/2026-11-sekret-catalog.sql), но ЦЕНЫ берутся
 * не из price_rrp, а из src/data/skrytye-dveri-products.ts — того же
 * источника, что у страницы /catalog/skrytye-dveri/. Так у двери одна цена
 * на всём сайте, и акции (SECRET_PRICES[].promo) сами начинаются и
 * заканчиваются в каталоге вместе со страницей скрытых дверей.
 *
 * Одна карточка = полотно + тип короба: «Секрет Стандарт» (алюминиевый
 * короб) и «Секрет Лайт» (комбинированный: алюминий + массив сосны).
 * Комплект скрытой двери — короб с петлями, без наличников.
 */
import { isPromoActive } from './promo-dates'
import {
  SECRET_PRICES_DISPLAY, REFLEX_PRICES, BOX_PRO_IMAGE, BOX_LITE_IMAGE,
  type SecretEdgeColor,
} from '../data/skrytye-dveri-products'

export const HIDDEN_SERIES_SLUG = 'sekret'

export type HiddenBox = 'standard' | 'lite'

interface HiddenModel {
  edge:    SecretEdgeColor
  reverse: boolean
  box:     HiddenBox
  reflex?: boolean
}

/** id моделей в Supabase (models.id) → какая строка прайса и какой короб. */
export const HIDDEN_MODELS: Record<string, HiddenModel> = {
  '01da3484-3994-49d2-a25a-e3f79cb73575': { edge: 'black', reverse: false, box: 'standard' }, // Секрет Стандарт, кромка чёрная
  'b5580517-9dfa-46b9-9b86-29bdffeb82a0': { edge: 'black', reverse: false, box: 'lite' },     // Секрет Лайт, кромка чёрная
  '1476c27f-8830-4a8d-9219-3ea83474cc95': { edge: 'black', reverse: true,  box: 'standard' }, // Секрет Реверс Стандарт, кромка чёрная
  'ca0c7421-f0f4-4a90-afe9-554e87c27b87': { edge: 'black', reverse: true,  box: 'lite' },     // Секрет Реверс Лайт, кромка чёрная
  // scripts/sql/2026-12-reflex-sekret-catalog.sql
  '4c8cb911-286d-49e4-aad1-f7e0dba7d479': { edge: 'black', reverse: false, box: 'standard', reflex: true },
  'c41852cc-4620-4d5d-aad2-016965aa45c2': { edge: 'black', reverse: false, box: 'lite',     reflex: true },
  'd5056cab-2f0b-4070-a5c9-edadc91e72b0': { edge: 'black', reverse: true,  box: 'standard', reflex: true },
  '2479bd2f-a10c-4357-a2b9-44adfb3eca2d': { edge: 'black', reverse: true,  box: 'lite',     reflex: true },
}

export const isHiddenSeries = (seriesSlug: string | undefined) => seriesSlug === HIDDEN_SERIES_SLUG
export const isReflexModel = (modelId?: string) => !!modelId && HIDDEN_MODELS[modelId]?.reflex === true
export function hiddenPriceValidUntil(modelId: string): string | undefined {
  const model = HIDDEN_MODELS[modelId]
  if (!model || model.reflex) return
  const row = SECRET_PRICES_DISPLAY.find(r => r.edgeColor === model.edge && r.reverse === model.reverse)
  const until = row?.promo?.validUntil
  return until && isPromoActive(until) ? until : undefined
}

export const hiddenOpening = (modelId: string) => HIDDEN_MODELS[modelId]?.reverse ? 'Обратное' : 'Прямое'

/** Текущие цены модели: полотно и короб (комплект минус полотно). null — не скрытая дверь. */
export function hiddenModelPrices(modelId: string | undefined): { blade: number; box: number } | null {
  const m = modelId ? HIDDEN_MODELS[modelId] : undefined
  if (!m) return null
  // Secret promotions do not apply to the mirrored blade.
  const prices = m.reflex ? REFLEX_PRICES : SECRET_PRICES_DISPLAY
  const p = prices.find(r => r.edgeColor === m.edge && r.reverse === m.reverse)
  if (!p) throw new Error(`Missing hidden door price for model ${modelId}`)
  const kit = m.box === 'lite' ? p.kitLitePrice : p.kitStandardPrice
  if (kit == null) throw new Error(`Unavailable hidden door kit for model ${modelId}`)
  return { blade: p.bladePrice, box: kit - p.bladePrice }
}

/** Фото — интерьерная сцена (рендер на всю площадь), а не вырезанная дверь:
    карточка и страница модели показывают его на всю подложку (cover). */
export const isScenePhoto = (seriesSlug: string | undefined) => isHiddenSeries(seriesSlug)

/** Подпись комплекта у цены: у скрытой двери наличников нет. */
export const kitLabel = (seriesSlug: string | undefined) =>
  isHiddenSeries(seriesSlug) ? 'С коробом' : 'С коробом и наличниками'

/** Разрез короба для страницы модели — те же рендеры, что на /catalog/skrytye-dveri/. */
export const HIDDEN_BOX_INFO: Record<HiddenBox, { name: string; image: string; caption: string; alt: string; text: string }> = {
  lite: {
    name:    'Короб Лайт',
    image:   BOX_LITE_IMAGE,
    caption: 'Короб «Секрет Лайт» — разрез',
    alt:     'Разрез короба «Секрет Лайт»: алюминиевый профиль с наполнением из массива сосны',
    text:    'Комбинированный: тонкостенный алюминиевый профиль задаёт геометрию, массив сосны внутри держит крепёж.',
  },
  standard: {
    name:    'Короб Стандарт',
    image:   BOX_PRO_IMAGE,
    caption: 'Короб «Секрет» — профиль',
    alt:     'Профиль короба «Секрет»: монолитный алюминиевый сплав со штукатурным крылом',
    text:    'Штукатурное крыло алюминиевого профиля помогает оформить стык со стеной. При усадке стены на стыке возможны трещины.',
  },
}

export const hiddenBoxOf = (modelId: string | undefined): HiddenBox | null =>
  (modelId && HIDDEN_MODELS[modelId]?.box) || null
