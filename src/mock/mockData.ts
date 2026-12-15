
import { Question, LessonContent, DailyVerse } from '@/types'

export const mockDailyVerse: DailyVerse = {
  id: 1,
  verse:
    'The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you.',
  reference: 'Numbers 6:24-25',
  blessing: "May you feel God's presence guiding every step of your journey today.",
  theme: 'Blessing',
  alreadyViewedToday: false,
}

export const getMockQuestions = (subject: string): Question[] => [
  {
    id: 'mock-1',
    type: 'multiple-choice',
    text: `Who is a primary figure in ${subject}?`,
    options: ['Noah', 'Abraham', 'Moses', 'Jesus'],
    correctIndex: 3,
    explanation: 'Jesus is central to the New Testament and Christian faith.',
  },
  {
    id: 'mock-2',
    type: 'true-false',
    text: `Is ${subject} part of the Biblical scriptures?`,
    options: ['True', 'False'],
    correctIndex: 0,
    correctAnswer: 'True',
    explanation: 'The studied subjects directly reflect historical and theological biblical teachings.',
  },
  {
    id: 'mock-3',
    type: 'fill-blank',
    text: 'For God so loved the world, that he gave his only begotten ___',
    correctAnswer: 'Son',
    explanation: 'John 3:16 - "that he gave his only begotten Son."',
  },
  {
    id: 'mock-4',
    type: 'ordering',
    text: 'Order these biblical events chronologically:',
    options: ['Creation', 'The Exodus', 'Reign of King David', 'The Gospels'],
    correctOrder: ['Creation', 'The Exodus', 'Reign of King David', 'The Gospels'],
    explanation:
      'Creation occurs first in Genesis, followed by the Exodus, King David in Samuel/Kings, and the Gospels in the New Testament.',
  },
  {
    id: 'mock-5',
    type: 'matching',
    text: 'Match the biblical figure with their associated event:',
    options: ['Flood', 'Exodus', 'Salvation', 'Covenant'],
    pairs: [
      { left: 'Noah', right: 'Flood' },
      { left: 'Abraham', right: 'Covenant' },
      { left: 'Moses', right: 'Exodus' },
      { left: 'Jesus', right: 'Salvation' },
    ],
    explanation: 'Each figure corresponds to key covenantal moments in salvation history.',
  },
  {
    id: 'mock-6',
    type: 'image',
    text: `Select the symbol representing peace and divine promise in biblical context regarding ${subject}:`,
    options: ['Dove with olive branch', 'Burning bush', 'Golden calf', 'Chariot of fire'],
    correctIndex: 0,
    explanation: 'The dove with an olive branch returned to Noah as a sign of peace and restored life.',
  },
]

export const getMockLessonContent = (
  pathTitle: string,
  _subjects: string[] = []
): LessonContent => ({
  title: pathTitle,
  content: [
    'The archives are currently being organized. Please explore the path subjects to begin your journey.',
  ],
  extraReadings: [],
})

export const getDailyVerse = async (): Promise<DailyVerse> => {
  return mockDailyVerse
}

export const generateQuestionsForSubject = async (
  subject: string,
  _difficulty?: any,
  _allowedTypes?: any
): Promise<Question[]> => {
  return getMockQuestions(subject)
}

export const generateLessonContent = async (
  pathTitle: string,
  subjects: string[] = []
): Promise<LessonContent> => {
  return getMockLessonContent(pathTitle, subjects)
}
