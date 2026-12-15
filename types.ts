export type QuestionType =
  | 'multiple-choice'
  | 'true-false'
  | 'fill-blank'
  | 'matching'
  | 'ordering'
  | 'image'
  | 'puzzle'

export interface Question {
  id: string
  type: QuestionType
  text: string
  explanation: string
  options?: string[]
  correctIndex?: number
  imageUrl?: string
  correctAnswer?: string
  pairs?: { left: string; right: string }[]
  correctOrder?: string[]
}

export type Difficulty = 'easy' | 'medium' | 'hard'

export interface Subject {
  id: string
  title: string
  description: string
  isLocked: boolean
  completed: boolean
  questions?: Question[]
  xpReward?: number
}

export interface Path {
  id: string
  title: string
  description: string
  subjects: Subject[]
  image: string
  isCustom?: boolean
  introContent?: string[]
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlockedAt?: Date
  condition: (user: UserProfile) => boolean
}

export interface UserPreferences {
  allowRetry: boolean
  questionTypes: {
    'true-false': boolean
    'fill-blank': boolean
    matching: boolean
    ordering: boolean
    image: boolean
    puzzle: boolean
  }
}

export interface UserProfile {
  name: string
  avatarSeed: string
  xp: number
  level: number
  totalQuestionsAnswered: number
  correctAnswers: number
  completedSubjectIds: string[]
  readPathIds: string[]
  unlockedAchievements: string[]
  customPaths: Path[]
  preferences: UserPreferences
  // Daily Verse tracking
  lastVerseViewedAt?: string // ISO String
  dailyStreak: number
}

export interface LessonContent {
  title: string
  content: string[]
  extraReadings: {
    title: string
    type: 'scripture' | 'topic'
    value: string
  }[]
}

export interface DailyVerse {
  id?: number
  verse: string
  reference: string
  blessing: string
  theme: string
  alreadyViewedToday?: boolean
}

export interface ViewDailyVerseResponse {
  xpEarned: number
  totalXp: number
  currentLevel: number
  streak: number
  lastVerseViewedAt: string
}

export type Trail = Path
export type PlayerStats = UserProfile

export interface Answer {
  questionId: string
  selectedOption: number | string
  isCorrect: boolean
}