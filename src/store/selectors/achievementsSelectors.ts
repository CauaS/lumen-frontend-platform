import { createSelector } from "@reduxjs/toolkit"
import { achievementsState } from "../rootSelector"

export const achievementsSelector = createSelector(
  achievementsState,
  (achievements) => achievements
)