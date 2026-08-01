import React from 'react'
import { ScrollText, BookOpen, ExternalLink } from 'lucide-react'

interface ContentProps {
  data: {
    content: string[]
    extraReadings?: {
      type: 'scripture' | 'topic'
      value: string
      title: string
    }[]
  }
  getLinkUrl: (type: 'scripture' | 'topic', value: string) => string
  handleComplete: () => void
}

const Content: React.FC<ContentProps> = ({ data, getLinkUrl, handleComplete }) => {
  return (
    <div className="p-6 md:p-10 space-y-8">
      <div className="prose prose-lg dark:prose-invert max-w-none text-biblical-text leading-relaxed">
        {data?.content.map((paragraph, idx) => (
          <p
            key={idx}
            className="first-letter:text-5xl first-letter:font-serif first-letter:text-biblical-orange first-letter:mr-2 first-letter:float-left"
          >
            {paragraph}
          </p>
        ))}
      </div>

      {/* Extra Reading Section */}
      {data?.extraReadings && data.extraReadings.length > 0 && (
        <div className="bg-biblical-highlight/50 rounded-xl p-6 border border-biblical-border">
          <h3 className="text-lg font-serif font-bold text-biblical-text mb-4 flex items-center gap-2">
            <ScrollText className="w-5 h-5 text-biblical-orange" />
            Further Study
          </h3>
          <div className="grid gap-3">
            {data.extraReadings.map((item, idx) => (
              <a
                key={idx}
                href={getLinkUrl(item.type, item.value)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 bg-biblical-card rounded-lg border border-biblical-border hover:border-biblical-orange/50 hover:shadow-sm transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${item.type === 'scripture' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'}`}
                  >
                    {item.type === 'scripture' ? (
                      <BookOpen className="w-4 h-4" />
                    ) : (
                      <ExternalLink className="w-4 h-4" />
                    )}
                  </div>
                  <span className="font-medium text-biblical-text group-hover:text-biblical-orange transition-colors">
                    {item.title}
                  </span>
                </div>
                <ExternalLink className="w-4 h-4 text-biblical-muted group-hover:text-biblical-text" />
              </a>
            ))}
          </div>
        </div>
      )}

      <hr className="border-biblical-border" />

      <div className="flex flex-col items-center justify-center space-y-4 pt-2">
        <p className="text-biblical-muted italic text-center text-sm">
          "Thy word is a lamp unto my feet, and a light unto my path."
        </p>

        <button
          onClick={handleComplete}
          className="group relative inline-flex items-center justify-center px-8 py-3 text-lg font-bold text-white transition-all duration-200 bg-biblical-orange rounded-full hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-500/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-biblical-orange"
        >
          <BookOpen className="w-5 h-5 mr-2" />
          Complete Reading & Start Path
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-orange-600 to-biblical-orange rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md"></div>
        </button>
      </div>
    </div>
  )
}

export default Content
