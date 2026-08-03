import { createSelector } from "@reduxjs/toolkit"
import { playerState } from "../rootSelector"

export const playerSelector = createSelector(
  playerState,
  (playerStats) => playerStats
)