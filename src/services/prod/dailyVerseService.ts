import type { DailyVerse, ViewDailyVerseResponse } from '@/types'

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('authToken')
  if (!token) {
    throw new Error('Authentication token not found. User must be authenticated to access daily verse API.')
  }
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

export const dailyVerseService = {
  async fetchDailyVerse(): Promise<{ data: DailyVerse }> {
    const response = await fetch('/api/v1/daily-verse', {
      headers: getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error(`dailyVerseService.fetchDailyVerse failed: ${response.status} ${response.statusText}`)
    }

    return response.json()
  },
  async viewDailyVerse(verseId: number): Promise<{ data: ViewDailyVerseResponse }> {
    const response = await fetch('/api/v1/daily-verse/view', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ verseId }),
    })

    if (!response.ok) {
      throw new Error(`dailyVerseService.viewDailyVerse failed: ${response.status} ${response.statusText}`)
    }

    return response.json()
  },
}
