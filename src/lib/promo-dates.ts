/**
 * src/lib/promo-dates.ts
 * Общая логика "активна/истекла" для акций — используется и Promo.astro
 * (главная, активные), и /promo-archive (истёкшие), чтобы не разойтись.
 */

export const parseLocalDate = (dateStr: string): Date => {
  const [year, month, day] = dateStr.split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

export const isPromoActive = (validUntil: string, now: Date = new Date()): boolean => {
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const deadline = parseLocalDate(validUntil)
  deadline.setHours(23, 59, 59, 999)
  return today <= deadline
}

// Keep statically built pages current, including tabs left open overnight.
export function watchPromoDates(update: (now: Date) => void) {
  let timer: number
  const refresh = () => {
    const now = new Date()
    update(now)
    const midnight = new Date(now)
    midnight.setHours(24, 0, 0, 0)
    window.clearTimeout(timer)
    timer = window.setTimeout(refresh, midnight.getTime() - now.getTime())
  }
  refresh()
  window.addEventListener('pageshow', event => { if (event.persisted) refresh() })
}

export const getDaysLeft = (validUntil: string, now: Date = new Date()): number => {
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const deadline = parseLocalDate(validUntil)
  deadline.setHours(0, 0, 0, 0)
  const diffDays = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  return Math.max(0, diffDays)
}

export const formatDate = (dateStr: string): string => {
  return parseLocalDate(dateStr).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
