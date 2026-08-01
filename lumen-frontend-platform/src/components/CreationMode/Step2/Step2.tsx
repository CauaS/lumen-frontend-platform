import { Trash2, Plus } from 'lucide-react'
import React from 'react'

interface Step2Props {
  introParagraphs: string[]
  handleParagraphChange: (idx: number, val: string) => void
  handleRemoveParagraph: (idx: number) => void
  handleAddParagraph: () => void
}

const Step2: React.FC<Step2Props> = ({
  introParagraphs,
  handleParagraphChange,
  handleRemoveParagraph,
  handleAddParagraph,
}) => {
  return (
    <div className="p-8 animate-in slide-in-from-right-4 fade-in flex-1 flex flex-col">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-biblical-text">Lesson Introduction</h3>
        <p className="text-sm text-biblical-muted">
          Write the content that users will read before starting the quizzes.
        </p>
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto max-h-[500px] pr-2">
        {introParagraphs.map((p, i) => (
          <div key={i} className="flex gap-2 items-start">
            <textarea
              className="flex-1 bg-biblical-highlight border border-biblical-border rounded-xl p-4 text-biblical-text focus:outline-none focus:border-biblical-orange min-h-[100px]"
              placeholder={`Paragraph ${i + 1}...`}
              value={p}
              onChange={e => handleParagraphChange(i, e.target.value)}
            />
            <button
              onClick={() => handleRemoveParagraph(i)}
              className="p-2 text-biblical-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
        <button
          onClick={handleAddParagraph}
          className="w-full py-3 border-2 border-dashed border-biblical-border rounded-xl text-biblical-muted font-bold hover:border-biblical-orange hover:text-biblical-orange transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" /> Add Paragraph
        </button>
      </div>
    </div>
  )
}

export default Step2
