import { Question, Trail, Achievement, Answer, PlayerStats, DailyVerse } from "@/types";
import { DailyVerseState } from "./reducers/dailyVerseReducer";

interface QuestionState {
  questions: Question[];
  currentQuestionIndex: number;
  currentQuestion: Question;
  answerSelection: number | null;
  answers: Answer[];
  totalNumberOfQuestions: number;
}

interface RootState {
  questions: QuestionState;
  trails: Trail[];
  achievements: Achievement[];
  player: PlayerStats;
  dailyVerse: DailyVerseState
}

export const questionsState = ({ questions }: RootState) => questions;
export const trailsState = ({ trails }: RootState) => trails;
export const achievementsState = ({ achievements }: RootState) => achievements;
export const playerState = ({player}: RootState) => player;
export const dailyVerseState = ({dailyVerse}: RootState) => dailyVerse;