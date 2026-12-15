import type { Path, Achievement, UserProfile, DailyVerse } from './types'
import { BookOpen, Shield, Zap, Star, Crown, Heart } from 'lucide-react' // We will use names to map icons

export const DAILY_VERSE: DailyVerse = {
  id: 1,
  verse:
    'The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you.',
  reference: 'Numbers 6:24-25',
  blessing: "May you feel God's presence guiding every step of your journey today.",
  theme: 'Blessing',
  alreadyViewedToday: false,
}

export const mockDailyVerse = DAILY_VERSE
// Added missing dailyStreak: 0 property to satisfy the UserProfile interface
export const INITIAL_USER: UserProfile = {
  name: 'Disciple',
  avatarSeed: 'Disciple123',
  xp: 0,
  level: 1,
  totalQuestionsAnswered: 0,
  correctAnswers: 0,
  completedSubjectIds: [],
  readPathIds: [],
  unlockedAchievements: [],
  customPaths: [], // Initialize empty array for custom paths
  dailyStreak: 0,
  preferences: {
    allowRetry: false,
    questionTypes: {
      'true-false': true,
      'fill-blank': true,
      matching: true,
      ordering: true,
      image: true,
      puzzle: true,
    },
  },
}

export const XP_PER_LEVEL_BASE = 100

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Complete your first lesson.',
    icon: 'BookOpen',
    condition: u => u.completedSubjectIds.length >= 1,
  },
  {
    id: 'scholar',
    title: 'Scholar',
    description: 'Reach Level 5.',
    icon: 'Crown',
    condition: u => u.level >= 5,
  },
  {
    id: 'wise',
    title: 'The Wise',
    description: 'Answer 10 questions correctly.',
    icon: 'Star',
    condition: u => u.correctAnswers >= 10,
  },
  {
    id: 'devoted',
    title: 'Devoted',
    description: 'Complete 5 different subjects.',
    icon: 'Heart',
    condition: u => u.completedSubjectIds.length >= 5,
  },
  {
    id: 'creator',
    title: 'The Architect',
    description: 'Create your first custom path.',
    icon: 'Award',
    condition: u => u.customPaths.length >= 1,
  },
]

export const PATHS: Path[] = [
  {
    id: 'genesis-path',
    title: 'Origins: Genesis',
    description: 'Explore the creation of the world, the fall of man, and the patriarchs.',
    image: 'https://picsum.photos/400/200?grayscale',
    subjects: [
      {
        id: 'creation',
        title: 'The Creation',
        description: 'God creates the heavens and the earth.',
        isLocked: false,
        completed: false,
      },
      {
        id: 'eden',
        title: 'Garden of Eden',
        description: 'The fall of Adam and Eve.',
        isLocked: true,
        completed: false,
      },
      {
        id: 'flood',
        title: 'Noah & The Flood',
        description: 'The great deluge and the ark.',
        isLocked: true,
        completed: false,
      },
      {
        id: 'abraham',
        title: 'Abraham',
        description: 'The father of many nations.',
        isLocked: true,
        completed: false,
      },
    ],
  },
  {
    id: 'exodus-path',
    title: 'Exodus & The Law',
    description: 'The journey from slavery to the promised land and the giving of the Law.',
    image: 'https://picsum.photos/400/203?grayscale',
    subjects: [
      {
        id: 'moses-call',
        title: 'The Burning Bush',
        description: 'God calls Moses to deliver His people.',
        isLocked: false,
        completed: false,
      },
      {
        id: 'plagues',
        title: 'The Ten Plagues',
        description: 'God shows his power over the gods of Egypt.',
        isLocked: true,
        completed: false,
      },
      {
        id: 'red-sea',
        title: 'Crossing the Sea',
        description: 'The waters part for Israel to escape.',
        isLocked: true,
        completed: false,
      },
      {
        id: 'commandments',
        title: 'The Ten Commandments',
        description: 'The covenant at Mount Sinai.',
        isLocked: true,
        completed: false,
      },
    ],
  },
  {
    id: 'gospels-path',
    title: 'The Gospels',
    description: 'Walk through the life, ministry, death, and resurrection of Jesus Christ.',
    image: 'https://picsum.photos/400/201?grayscale',
    subjects: [
      {
        id: 'nativity',
        title: 'The Nativity',
        description: 'The birth of Jesus in Bethlehem.',
        isLocked: false,
        completed: false,
      },
      {
        id: 'miracles',
        title: 'Miracles of Jesus',
        description: 'Healing the sick and calming the storm.',
        isLocked: true,
        completed: false,
      },
      {
        id: 'parables',
        title: 'Parables',
        description: 'Stories with earthly meanings and heavenly messages.',
        isLocked: true,
        completed: false,
      },
      {
        id: 'passion',
        title: 'The Passion',
        description: 'The crucifixion and resurrection.',
        isLocked: true,
        completed: false,
      },
    ],
  },
  {
    id: 'wisdom-path',
    title: 'Wisdom Literature',
    description: 'Poems, songs, and proverbs for living a godly life.',
    image: 'https://picsum.photos/400/202?grayscale',
    subjects: [
      {
        id: 'psalms',
        title: 'Psalms',
        description: 'Songs of praise and lament.',
        isLocked: false,
        completed: false,
      },
      {
        id: 'proverbs',
        title: 'Proverbs',
        description: 'Wisdom for daily living.',
        isLocked: true,
        completed: false,
      },
    ],
  },
]
