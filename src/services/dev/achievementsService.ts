import type { Achievement } from '@/types'
import { ACHIEVEMENTS } from '@/constants'

export const achievementsService = {
  async fetchAchievements(): Promise<Achievement[]> {
    return ACHIEVEMENTS
  },
}
