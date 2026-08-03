import { createSelector } from "@reduxjs/toolkit"
import { trailsState } from "../rootSelector"

export const trailsSelector = createSelector(
  trailsState,
  (trails) => trails
)