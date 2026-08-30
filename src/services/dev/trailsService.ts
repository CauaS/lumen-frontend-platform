import type { Path } from '@/types'
import { PATHS } from '@/constants'

export const trailsService = {
  async fetchTrails(): Promise<Path[]> {
    return PATHS
  },
}
