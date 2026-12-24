/**
 * Данные компании согласно законодательству РФ
 * Обновлено: июнь 2026 г.
 */

export const MAX_URL = 'https://max.ru/id452402308842_biz'
export const VK_URL = 'https://vk.com/vfddoors74'

export const companyLegalInfo = {
  // Основные реквизиты
  fullName: 'Индивидуальный предприниматель Липина Надежда Анатольевна',
  shortName: 'ВФД (Фирменный салон Владимирской фабрики дверей)',
  
  // Адреса
  address: {
    legal: 'г. Челябинск, ул. Братьев Кашириных, 131Б',
    postal: 'г. Челябинск, ул. Братьев Кашириных, 131Б',
    entrance: 'Вход со стороны ул. Чичерина',
    /** Короткая ссылка на карточку салона в Яндекс Картах (цель Метрики route_click) */
    routeUrl: 'https://yandex.ru/maps/-/CPTwZPi-',
    coordinates: { lat: 55.172868, lng: 61.306572 },
  },

  // Контакты
  contacts: {
    phone: [
      { raw: '+79000297888', label: '+7 (900) 029-78-88', title: 'Основной номер' },
      { raw: '+79630807888', label: '+7 (963) 080-78-88', title: 'Дополнительный номер' },
    ],
    email: 'vfddoors74@mail.ru',
    website: 'https://vfd74.ru',
  },

  // Реквизиты
  requisites: {
    ogrnip: '323745600047178',
    inn: '452402308842',
    okpo: '2021397319',
    okato: '75401364000',
    oktmo: '75701310000',
    pfr_number: '1273789246',
    fss_number: '1273789246',
  },

  // Regular hours outside the special dates below.
  workingHours: {
    weekdays: { opens: '10:00', closes: '20:00', label: 'Пн–Пт: 10:00–20:00' },
    saturday: { opens: '10:00', closes: '18:00', label: 'Сб: 10:00–18:00' },
    sunday: { opens: '10:00', closes: '18:00', label: 'Вс: 10:00–18:00' },
    shortDisplay: 'Пн–Пт: 10:00–20:00, Сб–Вс: 10:00–18:00',
  },

  // Сведения о руководителе
  director: {
    firstName: 'Надежда',
    lastName: 'Липина',
    middleName: 'Анатольевна',
    fullName: 'Липина Надежда Анатольевна',
    position: 'Индивидуальный предприниматель',
    experience: 'Более 20 лет в дверной отрасли',
  },

  // Информация о деятельности
  activity: {
    founded: 2014,
    registered: '27 марта 2023 г.',
    description: 'Фирменный салон Владимирской фабрики дверей. Реализация входных и межкомнатных дверей, алюминиевых перегородок, консультации по подбору, замер и монтаж.',
    license: 'Торговля допускается без лицензии',
  },

  // СПД и налоги
  taxation: {
    system: 'УСН (упрощённая система налогообложения)',
    regime: '15% (доход минус расходы), ПСН',
    tax_office: 'Межрайонная инспекция ФНС России № 17 по Челябинской области',
  },

  // Рабочее время для поисковых систем (schema.org)
  schemaOrgHours: [
    { dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '10:00', closes: '20:00' },
    { dayOfWeek: ['Saturday', 'Sunday'], opens: '10:00', closes: '18:00' },
  ],

  purchaseTerms: 'На сайте можно запросить консультацию и расчёт стоимости. Предварительный расчёт не является публичной офертой. До покупки согласуйте с салоном модель, наличие, количество, комплектацию, итоговую цену и срок передачи товара.',

  // Способы оплаты — список на /contacts/, фраза на /about/
  paymentMethods: [
    { title: 'Наличные',           description: 'Оплата наличными в салоне для оформления заказа' },
    { title: 'Банковская карта',   description: 'Оплата картами Visa, Mastercard, МИР через терминал в салоне' },
    { title: 'Безналичный расчёт', description: 'Оплата по счёту для юридических лиц и ИП без НДС' },
    { title: 'QR-код СБП',         description: 'Быстрая оплата через Систему быстрых платежей по QR-коду' },
  ],

  // Социальные сети
  socialMedia: [
    { name: 'VK', label: 'ВКонтакте', url: VK_URL, icon: '/media/icons/vk_logo.svg', darkIcon: '/icons/b_vk_logo.webp', lightIcon: '/icons/w_vk.webp' },
    { name: 'MAX', label: 'MAX', url: MAX_URL, icon: '/media/svg/max-logo.svg', darkIcon: '/icons/b_max_logo.webp', lightIcon: '/icons/w_max.webp' },
  ],

  // Дополнительная информация
  additional: {
    warranty: 'На продукцию заявлена гарантия 2 года, на монтаж — 12 месяцев. До покупки сверьте условия гарантии на выбранную модель и комплектующие с документами изготовителя. Гарантия не ограничивает права потребителя по закону.',
    warranty_installation: 'Гарантия на монтажные работы - 12 месяцев',
    free_consultation: true,
    free_measurement: true,
  },
}

/**
 * Условия доставки для structured data (schema.org Offer) —
 * единый источник для всех Product/Offer JSON-LD на сайте (модели, входные
 * двери, скрытые двери). Актуально на 22.09.2026 — при изменении сроков/цен
 * обновить здесь, а не в каждой странице по отдельности.
 */
export const merchantPolicy = {
  /** Доставка по Челябинску — фиксированная цена. За город — переменная
      (1000 ₽ + 45 ₽/км), в structured data не выражается (там нужна
      фиксированная цена/диапазон), поэтому в schema указан только
      городской тариф; условия за город — текстом на странице/у менеджера. */
  shipping: {
    '@type': 'OfferShippingDetails' as const,
    shippingRate: { '@type': 'MonetaryAmount' as const, value: 1000, currency: 'RUB' },
    shippingDestination: { '@type': 'DefinedRegion' as const, addressCountry: 'RU', addressLocality: 'Челябинск' },
  },
}

/**
 * Часы работы в форматированном виде для UI
 */
export const getFormattedHours = () => {
  const hours = companyLegalInfo.workingHours
  return [
    { day: 'Пн–Пт', time: `${hours.weekdays.opens}–${hours.weekdays.closes}` },
    { day: 'Сб', time: `${hours.saturday.opens}–${hours.saturday.closes}` },
    { day: 'Вс', time: `${hours.sunday.opens}–${hours.sunday.closes}` },
  ]
}

// Date ranges are inclusive in Chelyabinsk. Equal midnight times denote a closed day.
export const holidayHours = [
  { validFrom: '2026-12-30', validThrough: '2026-12-30', opens: '10:00', closes: '17:00' },
  { validFrom: '2026-12-31', validThrough: '2027-01-04', opens: '00:00', closes: '00:00' },
  { validFrom: '2027-01-05', validThrough: '2027-01-06', opens: '11:00', closes: '17:00' },
  { validFrom: '2027-01-07', validThrough: '2027-01-07', opens: '00:00', closes: '00:00' },
  { validFrom: '2027-01-08', validThrough: '2027-01-10', opens: '11:00', closes: '17:00' },
]

const dayMs = 86_400_000
const chelyabinskOffset = 5 * 3_600_000
export const holidayStart = Date.parse(holidayHours[0]!.validFrom) - chelyabinskOffset
export const holidayEnd = Date.parse(holidayHours.at(-1)!.validThrough) + dayMs - chelyabinskOffset
export const holidayLink = '/contacts/#holiday-hours'
export const specialOpeningHoursSpecification = holidayHours.map(period => ({
  '@type': 'OpeningHoursSpecification',
  ...period,
}))

const dayLabel = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' })

export function holidayDateLabel(from: string, through: string): string {
  const end = dayLabel.format(Date.parse(through))
  if (from === through) return end
  if (from.slice(0, 7) === through.slice(0, 7)) return `${Number(from.slice(-2))}–${end}`
  return `${dayLabel.format(Date.parse(from))} — ${end}`
}

function hoursForDate(localDay: Date) {
  const date = localDay.toISOString().slice(0, 10)
  const special = holidayHours.find(h => h.validFrom <= date && date <= h.validThrough)
  if (special) return special.opens === special.closes ? null : special
  const { weekdays, saturday, sunday } = companyLegalInfo.workingHours
  const day = localDay.getUTCDay()
  return day === 0 ? sunday : day === 6 ? saturday : weekdays
}

export function getIsOpenNow(now = new Date()): { isOpen: boolean; status: string } {
  // Read the shifted date only through UTC methods, independent of the visitor's time zone.
  const local = new Date(now.getTime() + chelyabinskOffset)
  const time = local.toISOString().slice(11, 16)
  const today = hoursForDate(local)
  if (today && time < today.opens) return { isOpen: false, status: `Откроемся сегодня в ${today.opens}` }
  if (today && time < today.closes) return { isOpen: true, status: `Работаем до ${today.closes}` }

  const next = new Date(local.getTime() + dayMs)
  let hours = hoursForDate(next)
  while (!hours) {
    next.setUTCDate(next.getUTCDate() + 1)
    hours = hoursForDate(next)
  }
  const when = next.getTime() - local.getTime() === dayMs ? 'завтра' : dayLabel.format(next)
  return { isOpen: false, status: `Откроемся ${when} в ${hours.opens}` }
}
