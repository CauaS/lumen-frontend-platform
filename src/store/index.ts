import { configureStore } from '@reduxjs/toolkit'
import playerReducer from './reducers/playerReducer'
import achievementsReducer from './reducers/achievementsReducer'
import dailyVerseReducer from './reducers/dailyVerseReducer'
import questionsReducer from './reducers/questionsReducer'
import trailsReducer from './reducers/trailsReducer'

export const store = configureStore({
  reducer: {
    player: playerReducer,
    achievements: achievementsReducer,
    dailyVerse: dailyVerseReducer,
    questions: questionsReducer,
    trails: trailsReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
