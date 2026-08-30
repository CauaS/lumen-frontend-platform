import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

import { Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { useSelector } from 'react-redux'
import type { RootState } from '../../store'
import { useAppDispatch } from '../../store/hook'
import { initializeLessonViewPage } from '../../asyncActions/initializeLessonViewPage'
import { findPathById } from '../../utils/paths'
import { BackButton, HeroImage, Content } from './components'
import { LessonContent } from '@/types'

const LessonView: React.FC = () => {
  const { pathId } = useParams<{ pathId: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const completedSubjectIds = useSelector((state: RootState) => state.player.completedSubjectIds)
  const customPaths = useSelector((state: RootState) => state.player.customPaths)

  const [data, setData] = useState<LessonContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [readingTime, setReadingTime] = useState(0)

  // Search in both system and custom paths
  const path = findPathById(pathId, customPaths)

  useEffect(() => {
    if (!path) return

    setLoading(true)
    dispatch(initializeLessonViewPage(path))
      .unwrap()
      .then(result => setData(result))
      .finally(() => setLoading(false))
  }, [pathId, dispatch, path])

  // Calculate reading time whenever data changes
  useEffect(() => {
    if (data && data.content) {
      const totalWords = data.content.join(' ').split(/\s+/).length
      setReadingTime(Math.ceil(totalWords / 200))
    }
  }, [data])

  if (!path) {
    return (
      <div className="text-center p-10">
        <h2 className="text-2xl text-biblical-text">Path not found</h2>
        <button onClick={() => navigate('/')} className="text-biblical-orange mt-4">
          Go Home
        </button>
      </div>
    )
  }

  const handleComplete = () => {
    // Navigate to first incomplete quiz or dashboard
    if (path.subjects.length > 0) {
      const firstSubject = path.subjects[0]
      const isCompleted = completedSubjectIds.includes(firstSubject.id)

      if (!isCompleted) {
        navigate(`/quiz/${firstSubject.id}`)
        return
      }
    }
    navigate('/')
  }

  const getLinkUrl = (type: 'scripture' | 'topic', value: string) => {
    if (type === 'scripture') {
      return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(value)}&version=NIV`
    }
    return `https://www.google.com/search?q=${encodeURIComponent(value)}`
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] animate-in fade-in">
        <Loader2 className="w-12 h-12 text-biblical-orange animate-spin mb-4" />
        <p className="text-biblical-muted font-serif text-lg">Preparing the scriptures...</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 animate-in fade-in duration-700">
      <BackButton />

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-biblical-card border border-biblical-border rounded-2xl overflow-hidden shadow-xl"
      >
        {/* Hero Image */}
        <HeroImage path={path} readingTime={readingTime} data={data} />

        {/* Content */}
        <Content data={data} getLinkUrl={getLinkUrl} handleComplete={handleComplete} />
      </motion.div>
    </div>
  )
}

export default LessonView
