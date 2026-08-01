import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { PATHS } from '../../constants'
import type { LessonContent } from '../../services/geminiService'
import { generateLessonContent } from '../../services/geminiService'
import { Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { useSelector, useDispatch } from 'react-redux'
import type { RootState } from '../../store'
import { markPathRead } from '../../store/userSlice'
import { BackButton, HeroImage, Content } from './components'

const LessonView: React.FC = () => {
  const { pathId } = useParams<{ pathId: string }>()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const completedSubjectIds = useSelector((state: RootState) => state.user.completedSubjectIds)
  const customPaths = useSelector((state: RootState) => state.user.customPaths)

  const [data, setData] = useState<LessonContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [readingTime, setReadingTime] = useState(0)

  // Search in both system and custom paths
  const path = PATHS.find(p => p.id === pathId) || customPaths.find(p => p.id === pathId)

  useEffect(() => {
    if (path) {
      // Mark as read immediately on load
      dispatch(markPathRead(path.id))

      const fetchContent = async () => {
        setLoading(true)

        // Logic check: Is this a custom path with static content?
        if (path.isCustom && path.introContent && path.introContent.length > 0) {
          const staticContent: LessonContent = {
            title: path.title,
            content: path.introContent,
            extraReadings: [], // Custom paths might not have extra readings logic implemented yet
          }
          setData(staticContent)
        } else {
          // It's a system path, ask AI
          const result = await generateLessonContent(
            path.title,
            path.subjects.map(s => s.title)
          )
          setData(result)
        }

        setLoading(false)
      }
      fetchContent()
    }
  }, [pathId, dispatch, path]) // Added path to dependency array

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
