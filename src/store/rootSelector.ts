import { Question, Trail, Achievement, Answer, PlayerStats } from "@/types";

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
  playerStats: PlayerStats;
}

export const questionsState = ({ questions }: RootState) => questions;
export const trailsState = ({ trails }: RootState) => trails;
export const achievementsState = ({ achievements }: RootState) => achievements;
export const playerState = ({ playerStats }: RootState) => playerStats;
