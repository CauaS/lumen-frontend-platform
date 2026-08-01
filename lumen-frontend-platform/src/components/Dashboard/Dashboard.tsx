import React from 'react'
import type { Path } from '../../types'
import { Lock, BookOpen, Check, Play, ArrowRight, PenTool } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import type { RootState } from '../../store'
import MobilePathSection from './MobileView/MobilePathSection'
import DesktopPathSection from './DesktopView/DesktopPathSection'

interface DashboardProps {
  paths: Path[]
}

const Dashboard: React.FC<DashboardProps> = ({ paths: systemPaths }) => {
  const navigate = useNavigate()

  const completedSubjectIds = useSelector((state: RootState) => state.user.completedSubjectIds)
  const readPathIds = useSelector((state: RootState) => state.user.readPathIds)
  const customPaths = useSelector((state: RootState) => state.user.customPaths)

  const navigateToLesson = (pathId: string) => navigate(`/lesson/${pathId}`)
  const navigateToQuiz = (subjectId: string) => navigate(`/quiz/${subjectId}`)

  return (
    <div className="pb-24 animate-in fade-in duration-700 relative">
      {/* Header (Shared) */}
      <div className="text-center pt-4 mb-8 md:mb-12 px-4">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-biblical-text">
          The Journey
        </h1>
        <p className="text-biblical-muted text-sm md:text-base mt-2 font-serif italic">
          "Your word is a lamp for my feet, a light on my path."
        </p>
      </div>

      {/* ========================================== */}
      {/* MOBILE VIEW (Winding Map) - md:hidden      */}
      {/* ========================================== */}
      <div className="md:hidden space-y-16 px-4">
        {/* System Paths */}
        {systemPaths.map((path, index) => (
          <MobilePathSection
            key={path.id}
            path={path}
            index={index}
            completedSubjectIds={completedSubjectIds}
            readPathIds={readPathIds}
            onLesson={() => navigateToLesson(path.id)}
            onQuiz={navigateToQuiz}
          />
        ))}

        {/* Custom Paths Section */}
        {customPaths.length > 0 && (
          <div className="pt-8 border-t-2 border-dashed border-biblical-border">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-serif font-bold text-biblical-text flex items-center justify-center gap-2">
                <PenTool className="w-5 h-5 text-biblical-orange" /> My Creations
              </h2>
            </div>
            {customPaths.map((path, index) => (
              <MobilePathSection
                key={path.id}
                path={path}
                index={index} // Just for visuals, number might restart
                completedSubjectIds={completedSubjectIds}
                readPathIds={readPathIds}
                onLesson={() => navigateToLesson(path.id)}
                onQuiz={navigateToQuiz}
              />
            ))}
          </div>
        )}
      </div>

      {/* ========================================== */}
      {/* DESKTOP VIEW (Grid Layout) - hidden md:block */}
      {/* ========================================== */}
      <div className="hidden md:block max-w-5xl mx-auto px-6 space-y-16">
        {systemPaths.map((path, index) => (
          <DesktopPathSection
            key={path.id}
            path={path}
            index={index}
            completedSubjectIds={completedSubjectIds}
            readPathIds={readPathIds}
            onLesson={() => navigateToLesson(path.id)}
            onQuiz={navigateToQuiz}
          />
        ))}

        {/* Custom Paths Section Desktop */}
        {customPaths.length > 0 && (
          <div className="pt-10 border-t border-biblical-border">
            <h2 className="text-3xl font-serif font-bold text-biblical-text mb-8 flex items-center gap-3">
              <PenTool className="w-8 h-8 text-biblical-orange" /> My Creations
            </h2>
            <div className="space-y-16">
              {customPaths.map((path, index) => (
                <DesktopPathSection
                  key={path.id}
                  path={path}
                  index={index}
                  completedSubjectIds={completedSubjectIds}
                  readPathIds={readPathIds}
                  onLesson={() => navigateToLesson(path.id)}
                  onQuiz={navigateToQuiz}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
export default Dashboard
