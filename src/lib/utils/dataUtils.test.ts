import { describe, it, expect } from 'vitest'
import { filterData, summarize } from './dataUtils'

const mock = [
  { id: '1', date: '2026-03-01', category: 'cloud', amount: 100, source: 'api' },
  { id: '2', date: '2026-03-02', category: 'server', amount: 200, source: 'api' }
]

describe('dataUtils', () => {
  it('filter by date', () => {
    const res = filterData(mock, { startDate: '2026-03-02' })
    expect(res.length).toBe(1)
  })

  it('sum total', () => {
    const s = summarize(mock)
    expect(s.total).toBe(300)
  })
})