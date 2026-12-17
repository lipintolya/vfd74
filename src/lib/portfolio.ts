import { PORTFOLIO_WORKS, type WorkCategory } from '../data/portfolio-works'
import { typograph } from './typograph'

export const catalogByCategory: Record<WorkCategory, string> = {
  interior: '/catalog/',
  hidden: '/catalog/skrytye-dveri/',
  entrance: '/vhodnye-dveri/',
  partitions: '/partitions/',
}

// Keep gallery originals and project stories out of the filter island's props.
export const portfolioCards = [...PORTFOLIO_WORKS]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map(work => ({
    id: work.id,
    category: work.category,
    title: typograph(work.previewTitle ?? work.model ?? work.title),
    detail: typograph(work.previewDetail ?? work.coating ?? work.location),
    count: work.images.length,
  }))

export type PortfolioCardData = typeof portfolioCards[number]
