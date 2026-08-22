import { createSelector } from "@reduxjs/toolkit"
import { dailyVerseState } from "../rootSelector"

export const dailyVerseSelector = createSelector(
  dailyVerseState,
  (dailyVerse) => dailyVerse
)