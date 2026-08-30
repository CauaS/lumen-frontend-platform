import React, { useState, useEffect, useRef } from 'react'
import { Routes, Route, useLocation, Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useSpring } from 'framer-motion'
import { Loader2, PlusCircle, LayoutDashboard, User, Moon, Sun } from 'lucide-react'
import { XP_PER_LEVEL_BASE, PATHS } from './constants'
import CreationMode from './src/components/CreationMode/CreationMode'
import DailyVerseStory from './src/components/DailyVerseStory/DailyVerseStory'
import Dashboard from './src/components/Dashboard/Dashboard'
import ErrorBoundary from './src/components/ErrorBoundary'
import LessonView from './src/components/LessonView/LessonView'
import LevelUpOverlay from './src/components/LevelUpOverlay'
import Profile from './src/components/Profile/Profile'
import Quiz from './src/components/Quiz/Quiz'
import { getDailyVerse, mockDailyVerse } from './src/mock/mockData'
import { RootState } from './src/store'
import type { DailyVerse } from './types'
import { useAppDispatch } from './src/store/hook'
import { initializeDailyVersePage } from './src/asyncActions/initializeDailyVersePage'
import { dailyVerseSelector } from './src/store/selectors/dailyVerseSelector'
import {
  handleClose,
  handleComplete,
  handleLoading,
  handleVisibility,
  DailyVerseState,
  completeDailyVerse,
} from './src/store/reducers/dailyVerseReducer'


const App: React.FC = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const player = useSelector((state: RootState) => state.player)
  const dailyVerse = useSelector(dailyVerseSelector);
  const [showLevelUp, setShowLevelUp] = useState(false)
  const [showDailyVerse, setShowDailyVerse] = useState(false)
  const [dailyVerseData, setDailyVerseData] = useState<DailyVerse | null>(null)
  const [loadingVerse, setLoadingVerse] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const prevLevelRef = useRef(player.level)

  const location = useLocation()

  // Trigger Daily Verse if not viewed today
  useEffect(() => {
    const checkDailyVerse = async () => {
      const today = new Date().toISOString().split('T')[0]
      const lastViewed = player.lastVerseViewedAt?.split('T')[0]

      if (lastViewed !== today) {
        dispatch(handleLoading(true))
        await dispatch(initializeDailyVersePage())
        dispatch(handleVisibility(true))
        dispatch(handleLoading(false))
      }
    }

    checkDailyVerse()
  }, [player.lastVerseViewedAt, dispatch])

  const handleCompleteVerse = () => {
    dispatch(completeDailyVerse())
    dispatch(handleComplete())
    // Navigate to dashboard as requested
    navigate('/')
  }

  const handleCloseVerse = () => {
    dispatch(handleClose())
    // Also navigate to dashboard when closed on the final screen
    navigate('/')
  }

  // Watch for Level Up
  useEffect(() => {
    if (player.level > prevLevelRef.current) {
      setShowLevelUp(true)
      prevLevelRef.current = player.level
    }
  }, [player.level])

  // XP Animation Logic
  const calculateTotalXP = (level: number, xp: number) => {
    return (XP_PER_LEVEL_BASE * (level - 1) * level) / 2 + xp
  }

  const targetTotalXP = calculateTotalXP(player.level, player.xp)
  const xpSpring = useSpring(targetTotalXP, { stiffness: 40, damping: 20 })

  const [displayState, setDisplayState] = useState({
    level: player.level,
    xp: player.xp,
    progress: (player.xp / (player.level * XP_PER_LEVEL_BASE)) * 100,
    nextLevelThreshold: player.level * XP_PER_LEVEL_BASE,
  })

  useEffect(() => {
    xpSpring.set(targetTotalXP)
  }, [targetTotalXP, xpSpring])

  useEffect(() => {
    const unsubscribe = xpSpring.on('change', latest => {
      let lvl = 1
      let threshold = XP_PER_LEVEL_BASE * lvl
      let remaining = latest

      while (remaining >= threshold) {
        remaining -= threshold
        lvl++
        threshold = XP_PER_LEVEL_BASE * lvl
      }

      const safeRemaining = Math.max(0, remaining)
      setDisplayState({
        level: lvl,
        xp: Math.floor(safeRemaining),
        progress: (safeRemaining / threshold) * 100,
        nextLevelThreshold: threshold,
      })
    })
    return () => unsubscribe()
  }, [xpSpring])

  // Theme Effects
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null
    if (savedTheme) setTheme(savedTheme)
    else if (window.matchMedia('(prefers-color-scheme: light)').matches) setTheme('light')
  }, [])

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(prev => (prev === 'light' ? 'dark' : 'light'))

  return (
    <div className="min-h-screen bg-biblical-main text-biblical-text font-sans selection:bg-biblical-orange selection:text-white transition-colors duration-300">
      {/* Daily Verse Story */}
      {dailyVerse?.isVisible && (dailyVerse.data || dailyVerse.verse) && (
        <DailyVerseStory
          data={dailyVerse.data || {} as DailyVerse}
          streak={player.dailyStreak + 1} // Anticipating the new streak
          onComplete={handleCompleteVerse}
          onClose={handleCloseVerse}
        />
      )}

      {/* Loading Overlay for Verse Fetching */}
      {dailyVerse.isLoading && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-biblical-orange animate-spin" />
        </div>
      )}

      {/* Level Up Overlay */}
      <LevelUpOverlay
        show={showLevelUp}
        newLevel={player.level}
        onClose={() => setShowLevelUp(false)}
      />

      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-biblical-main/80 backdrop-blur-md border-b border-biblical-border transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <Link to="/" className="flex items-center cursor-pointer">
              <span className="text-2xl font-serif font-bold text-biblical-text tracking-tight">
                The Salt<span className="text-biblical-orange">.</span>
              </span>
            </Link>

            <div className="flex items-center space-x-2 md:space-x-6">
              <div className="hidden md:flex flex-col items-end w-36">
                <div className="text-xs font-bold text-biblical-muted uppercase flex justify-between w-full">
                  <span className="text-biblical-orange">Lvl {displayState.level}</span>
                  <span>
                    {displayState.xp} / {displayState.nextLevelThreshold}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-gray-200 dark:bg-black/40 rounded-full mt-1 border border-biblical-border overflow-hidden">
                  <div
                    className="h-full bg-biblical-orange rounded-full"
                    style={{ width: `${Math.min(displayState.progress, 100)}%` }}
                  />
                </div>
              </div>

              <Link
                to="/create"
                className={`p-2 rounded-lg transition-colors hidden md:block ${location.pathname === '/create' ? 'bg-biblical-orange/10 text-biblical-orange' : 'text-biblical-muted hover:text-biblical-text'}`}
                title="Create Path"
              >
                <PlusCircle className="w-6 h-6" />
              </Link>

              <Link
                to="/"
                className={`p-2 rounded-lg transition-colors ${location.pathname === '/' ? 'bg-biblical-orange/10 text-biblical-orange' : 'text-biblical-muted hover:text-biblical-text'}`}
              >
                <LayoutDashboard className="w-6 h-6" />
              </Link>

              <Link
                to="/profile"
                className={`p-2 rounded-lg transition-colors ${location.pathname === '/profile' ? 'bg-biblical-orange/10 text-biblical-orange' : 'text-biblical-muted hover:text-biblical-text'}`}
              >
                <User className="w-6 h-6" />
              </Link>

              <div className="h-6 w-px bg-biblical-border mx-2"></div>

              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-biblical-muted hover:text-biblical-text hover:bg-biblical-highlight transition-colors"
              >
                {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<Dashboard paths={PATHS} />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/create" element={<CreationMode />} />
          <Route
            path="/lesson/:pathId"
            element={
              <ErrorBoundary>
                <LessonView />
              </ErrorBoundary>
            }
          />
          <Route
            path="/quiz/:subjectId"
            element={
              <ErrorBoundary>
                <Quiz />
              </ErrorBoundary>
            }
          />
          <Route
            path="*"
            element={<div className="text-center p-10 text-biblical-muted">Page not found</div>}
          />
        </Routes>
      </main>
    </div>
  )
}

export default App
