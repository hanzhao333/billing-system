import type { BillingItem, Filter, Summary } from '$lib/types/billing'

export function filterData(data: BillingItem[], f: Filter): BillingItem[] {
  return data.filter(item => {
    const okDate =
      (!f.startDate || item.date >= f.startDate) &&
      (!f.endDate || item.date <= f.endDate)

    const okCat = !f.category || item.category === f.category
    return okDate && okCat
  })
}

export function summarize(data: BillingItem[]): Summary {
  const total = data.reduce((s, i) => s + i.amount, 0)

  const byCategory = data.reduce((acc, i) => {
    acc[i.category] = (acc[i.category] || 0) + i.amount
    return acc
  }, {} as Record<string, number>)

  const byDate = data.reduce((acc, i) => {
    const found = acc.find(x => x.date === i.date)
    if (found) found.amount += i.amount
    else acc.push({ date: i.date, amount: i.amount })
    return acc
  }, [] as Summary['byDate'])

  return { total, byCategory, byDate }
}