import type { Path } from '@/types'
import { Check, BookOpen, Play, ArrowRight, Lock } from 'lucide-react'

interface SectionProps {
  path: Path
  index: number
  completedSubjectIds: string[]
  readPathIds: string[]
  onLesson: () => void
  onQuiz: (id: string) => void
}

const DesktopPathSection: React.FC<SectionProps> = ({
  path,
  index,
  completedSubjectIds,
  readPathIds,
  onLesson,
  onQuiz,
}) => {
  const isPathRead = readPathIds.includes(path.id)

  return (
    <div className="bg-biblical-card border border-biblical-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Desktop Path Header */}
      <div className="flex flex-col md:flex-row border-b border-biblical-border">
        <div className="md:w-1/3 h-48 md:h-auto relative overflow-hidden">
          <img
            src={path.image}
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            alt={path.title}
          />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
        </div>
        <div className="p-8 flex-1 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`text-xs font-bold uppercase tracking-widest ${path.isCustom ? 'text-blue-500' : 'text-biblical-orange'}`}
            >
              {path.isCustom ? 'Community Path' : `Chapter ${index + 1}`}
            </span>
            {isPathRead && (
              <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Check className="w-3 h-3" /> Started
              </span>
            )}
          </div>
          <h2 className="text-3xl font-serif font-bold text-biblical-text mb-3">{path.title}</h2>
          <p className="text-biblical-muted mb-6 max-w-lg">{path.description}</p>

          <button
            onClick={onLesson}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold w-fit transition-all ${
              isPathRead
                ? 'bg-biblical-highlight text-biblical-text hover:bg-biblical-border'
                : 'bg-biblical-orange text-white hover:bg-orange-600 shadow-lg shadow-orange-500/20'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            {isPathRead ? 'Review Introduction' : 'Begin Introduction'}
          </button>
        </div>
      </div>

      {/* Desktop Subject Grid */}
      <div className="p-8 bg-biblical-main/30">
        <h3 className="text-sm font-bold text-biblical-muted uppercase tracking-wider mb-6">
          Learning Path
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {path.subjects.map((subject, i) => {
            const isCompleted = completedSubjectIds.includes(subject.id)
            // Desktop logic: Unlocked if prev subject complete OR (if first subject) path is read
            let isUnlocked = false
            if (i === 0) {
              isUnlocked = isPathRead
            } else {
              isUnlocked = completedSubjectIds.includes(path.subjects[i - 1].id)
            }

            return (
              <button
                key={subject.id}
                disabled={!isUnlocked && !isCompleted}
                onClick={() => (isUnlocked || isCompleted) && onQuiz(subject.id)}
                className={`
                        text-left relative p-5 rounded-xl border-2 transition-all duration-200 group
                        ${
                          isCompleted
                            ? 'bg-green-50 dark:bg-green-900/10 border-green-500/30 hover:border-green-500 hover:shadow-md'
                            : isUnlocked
                              ? 'bg-biblical-card border-biblical-orange hover:border-orange-600 hover:shadow-lg hover:-translate-y-1'
                              : 'bg-biblical-highlight border-transparent opacity-60 cursor-not-allowed'
                        }
                     `}
              >
                <div className="flex justify-between items-start mb-3">
                  <div
                    className={`
                            w-10 h-10 rounded-full flex items-center justify-center shadow-sm
                            ${
                              isCompleted
                                ? 'bg-green-500 text-white'
                                : isUnlocked
                                  ? 'bg-biblical-orange text-white'
                                  : 'bg-biblical-border text-biblical-muted'
                            }
                         `}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5" />
                    ) : isUnlocked ? (
                      <Play className="w-5 h-5 ml-0.5" />
                    ) : (
                      <Lock className="w-5 h-5" />
                    )}
                  </div>
                  {isUnlocked && !isCompleted && (
                    <span className="text-xs font-bold text-biblical-orange uppercase bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded">
                      Next
                    </span>
                  )}
                </div>

                <h4
                  className={`font-serif font-bold text-lg mb-1 ${!isUnlocked ? 'text-biblical-muted' : 'text-biblical-text'}`}
                >
                  {subject.title}
                </h4>
                <p className="text-xs text-biblical-muted leading-relaxed line-clamp-2">
                  {subject.description}
                </p>

                {isUnlocked && (
                  <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                    <ArrowRight className="w-4 h-4 text-biblical-orange" />
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default DesktopPathSection
