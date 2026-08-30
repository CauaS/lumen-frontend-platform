import type { Path } from '@/types'

export const trailsService = {
  async fetchTrails(): Promise<Path[]> {
    throw new Error('trailsService.fetchTrails: no prod backend is specified yet')
  },
}
