import type { Achievement } from '@/types'

export const achievementsService = {
  async fetchAchievements(): Promise<Achievement[]> {
    throw new Error('achievementsService.fetchAchievements: no prod backend is specified yet')
  },
}
