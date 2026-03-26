import type { BillingItem } from '$lib/types/billing'

export async function fetchFromApi(): Promise<BillingItem[]> {
  await new Promise(r => setTimeout(r, 300))
  return [
    { id: '1', date: '2026-03-01', category: 'cloud', amount: 1200, source: 'api' },
    { id: '2', date: '2026-03-02', category: 'server', amount: 800, source: 'api' },
    { id: '3', date: '2026-03-03', category: 'network', amount: 400, source: 'api' },
  ]
}