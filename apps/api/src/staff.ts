export interface Staff {
  id: string
  name: string
  email: string
  role: 'agent'
}

// In-memory mock data until the staff table exists.
export const staff: readonly Staff[] = [
  { id: 'stf-001', name: 'Somchai Jaidee', email: 'somchai@novadesk.local', role: 'agent' },
  { id: 'stf-002', name: 'Suda Rakdee', email: 'suda@novadesk.local', role: 'agent' },
  { id: 'stf-003', name: 'Anan Sukjai', email: 'anan@novadesk.local', role: 'agent' },
]
