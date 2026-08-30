import { createAsyncThunk } from '@reduxjs/toolkit'
import { populateTrails } from '../store/reducers/trailsReducer'
import { trailsService } from '../services'
import type { Path } from '@/types'

export const initializeTrailsPage = createAsyncThunk(
    'trails/populateTrails',
    async (_arg: void | string, { dispatch }) => {
        const trailsData: Path[] = await trailsService.fetchTrails()
        dispatch(populateTrails(trailsData))
        return trailsData
    }
)