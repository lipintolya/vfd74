import { PORTFOLIO_WORKS, type PortfolioWork, type WorkCategory } from '../data/portfolio-works'
import { typograph } from './typograph'

export const catalogByCategory: Record<WorkCategory, string> = {
  interior: '/catalog/',
  hidden: '/catalog/skrytye-dveri/',
  entrance: '/vhodnye-dveri/',
  partitions: '/partitions/',
}

export function workCategories(work: PortfolioWork): WorkCategory[] {
  return work.secondaryCategory ? [work.category, work.secondaryCategory] : [work.category]
}

// Keep gallery originals and project stories out of the filter island's props.
export const portfolioCards = [...PORTFOLIO_WORKS]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map(work => ({
    id: work.id,
    date: work.date,
    dateLabel: work.label,
    categories: workCategories(work),
    title: typograph(work.previewTitle ?? work.model ?? work.title),
    detail: typograph(work.previewDetail ?? work.coating ?? work.location),
    count: work.images.length,
  }))

export type PortfolioCardData = typeof portfolioCards[number]
