import type { Step } from './partitions'
import { companyLegalInfo } from '../lib/contacts-data'
import { INSTALL_FROM_PRICE } from './skrytye-dveri-products'
import { SERVICES, rubFrom } from './services'

const { install } = SERVICES

/* «Как мы работаем» на главной — общий процесс покупки (двери, скрытые
   двери, перегородки), в отличие от steps в partitions.ts (тот описывает
   только производственный цикл алюминиевых перегородок: 45 дней, RAL и т.д.).
   Коротко: заголовок + одна-две фразы; цены — из services.ts. */
export const howItWorksSteps: Step[] = [
  {
    num:   '01',
    title: 'Выбор модели',
    text:  'Приходите в салон на Кашириных, 131Б или звоните — подберём модель, цвет и комплектацию под интерьер и бюджет.',
  },
  {
    num:   '02',
    title: 'Замер',
    text:  'Замерщик снимет размеры проёма и учтёт особенности стен — от этого зависят смета и точность монтажа.',
    price: { value: 'Бесплатно', note: 'Межкомнатные двери и перегородки в Челябинске при заказе. Для входных дверей — 500 ₽' },
  },
  {
    num:   '03',
    title: 'Монтаж дверей',
    text:  `Тариф ниже — за обычную межкомнатную дверь. Для скрытых дверей монтаж ${rubFrom(INSTALL_FROM_PRICE)} за дверь. Состав работ согласуем до заказа.`,
    price: {
      value: rubFrom(install.priceFrom),
      note:  `За дверь, если дверь одна — ${rubFrom(install.singleFrom)}`,
      mark:  true,
    },
  },
  {
    num:   '04',
    title: 'Гарантия',
    text:  companyLegalInfo.additional.warranty,
  },
]

/** HowTo-разметка для rich-результатов Google/Яндекс — шаги совпадают
    с howItWorksSteps 1:1 (name/text), чтобы разметка не расходилась с
    видимым контентом страницы. */
export const howToSchema = {
  '@context': 'https://schema.org',
  '@type':    'HowTo',
  name:       'Как купить и установить двери или перегородки в ВФД',
  description: 'Процесс покупки и монтажа дверей и алюминиевых перегородок в салоне ВФД на Кашириных, Челябинск — от выбора модели до гарантии.',
  step: howItWorksSteps.map((s) => ({
    '@type': 'HowToStep',
    position: Number(s.num),
    name:     s.title,
    text:     s.text,
  })),
}
