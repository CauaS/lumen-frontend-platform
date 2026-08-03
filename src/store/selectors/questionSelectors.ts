import { createSelector } from "@reduxjs/toolkit"
import { questionsState } from "../rootSelector"

export const questionSelector = createSelector(
  questionsState,
  (questions) => questions
)
