import { configureStore } from '@reduxjs/toolkit'
import userReducer from './userSlice'
import playerReducer from "./reducers/playerReducer"
import achievementsReducer from "./reducers/achievementsReducer"
import dailyVerseReducer from "./reducers/dailyVerseReducer"

export const store = configureStore({
  reducer: {
    user: userReducer,
    player: playerReducer,
    achievements: achievementsReducer,
    dailyVerse: dailyVerseReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
