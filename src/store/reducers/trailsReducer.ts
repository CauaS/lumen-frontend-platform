import { Path } from '@/types'
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export const trailsSlice = createSlice({
  name: 'trails',
  initialState: [] as Path[],
  reducers: {
    populateTrails: (_state, action: PayloadAction<Path[]>) => {
      return action.payload
    },
  },
})

export const { populateTrails } = trailsSlice.actions
export default trailsSlice.reducer