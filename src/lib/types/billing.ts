export interface BillingItem {
  id: string
  date: string
  category: 'cloud' | 'server' | 'network' | 'other'
  amount: number
  source: 'api' | 'upload'
}

export interface Filter {
  startDate?: string
  endDate?: string
  category?: string
}

export interface Summary {
  total: number
  byCategory: Record<string, number>
  byDate: Array<{ date: string; amount: number }>
}