import type { Question, Subject } from '@/types'
import { Trash2, Plus } from 'lucide-react'
import React from 'react'

interface Step3Props {
  subjects: Subject[]
  setSubjects: React.Dispatch<React.SetStateAction<Subject[]>>
  updateSubject: (sIdx: number, field: keyof Subject, value: any) => void
  handleAddSubject: () => void
  handleRemoveQuestion: (sIdx: number, qIdx: number) => void
  handleAddQuestion: (sIdx: number) => void
  updateQuestion: (sIdx: number, qIdx: number, field: keyof Question, value: any) => void
  updateOption: (sIdx: number, qIdx: number, oIdx: number, value: string) => void
}
const Step3: React.FC<Step3Props> = ({
  subjects,
  setSubjects,
  updateSubject,
  handleAddSubject,
  handleRemoveQuestion,
  handleAddQuestion,
  updateQuestion,
  updateOption,
}) => {
  return (
    <div className="p-8 animate-in slide-in-from-right-4 fade-in flex-1 flex flex-col">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-biblical-text">Curriculum</h3>
        <p className="text-sm text-biblical-muted">
          Create subjects (nodes on the map) and their quiz questions.
        </p>
      </div>

      <div className="space-y-8 pb-20">
        {subjects.map((subj, sIdx) => (
          <div
            key={subj.id}
            className="bg-biblical-highlight/50 border border-biblical-border rounded-xl p-6 relative group"
          >
            <button
              onClick={() => setSubjects(subjects.filter((_, i) => i !== sIdx))}
              className="absolute top-4 right-4 p-2 text-biblical-muted hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-xs font-bold uppercase text-biblical-muted">
                  Subject Title
                </label>
                <input
                  className="w-full bg-biblical-card border border-biblical-border rounded-lg p-2 mt-1 font-bold"
                  value={subj.title}
                  onChange={e => updateSubject(sIdx, 'title', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-biblical-muted">
                  Description
                </label>
                <input
                  className="w-full bg-biblical-card border border-biblical-border rounded-lg p-2 mt-1"
                  value={subj.description}
                  onChange={e => updateSubject(sIdx, 'description', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-biblical-muted flex items-center gap-1">
                  XP Reward{' '}
                  <span className="text-biblical-orange text-[10px] bg-biblical-orange/10 px-1 rounded">
                    Custom
                  </span>
                </label>
                <input
                  type="number"
                  className="w-full bg-biblical-card border border-biblical-border rounded-lg p-2 mt-1 font-mono"
                  value={subj.xpReward || 50}
                  onChange={e => updateSubject(sIdx, 'xpReward', parseInt(e.target.value))}
                />
              </div>
            </div>

            {/* Questions */}
            <div className="space-y-4 ml-4 border-l-2 border-biblical-border pl-4">
              <h4 className="text-sm font-bold text-biblical-muted uppercase">
                Questions ({subj.questions?.length || 0})
              </h4>

              {subj.questions?.map((q, qIdx) => (
                <div
                  key={q.id}
                  className="bg-biblical-card border border-biblical-border rounded-lg p-4"
                >
                  <div className="flex justify-between mb-2">
                    <input
                      className="flex-1 font-serif font-bold bg-transparent border-none focus:ring-0 p-0 text-lg"
                      value={q.text}
                      onChange={e => updateQuestion(sIdx, qIdx, 'text', e.target.value)}
                      placeholder="Question text..."
                    />
                    <button
                      onClick={() => handleRemoveQuestion(sIdx, qIdx)}
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {q.options?.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${q.id}`}
                          checked={q.correctIndex === oIdx}
                          onChange={() => updateQuestion(sIdx, qIdx, 'correctIndex', oIdx)}
                          className="accent-biblical-orange w-4 h-4"
                        />
                        <input
                          className={`flex-1 text-sm bg-biblical-highlight border border-biblical-border rounded px-2 py-1 ${q.correctIndex === oIdx ? 'border-green-500 text-green-700 bg-green-50' : ''}`}
                          value={opt}
                          onChange={e => updateOption(sIdx, qIdx, oIdx, e.target.value)}
                        />
                      </div>
                    ))}
                  </div>

                  <input
                    className="w-full text-sm bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded px-3 py-2 text-blue-800 dark:text-blue-300 placeholder-blue-400"
                    placeholder="Explanation for the correct answer..."
                    value={q.explanation}
                    onChange={e => updateQuestion(sIdx, qIdx, 'explanation', e.target.value)}
                  />
                </div>
              ))}

              <button
                onClick={() => handleAddQuestion(sIdx)}
                className="text-sm font-bold text-biblical-orange hover:underline flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Question
              </button>
            </div>
          </div>
        ))}

        <button
          onClick={handleAddSubject}
          className="w-full py-4 bg-biblical-card border-2 border-dashed border-biblical-border rounded-xl text-biblical-text font-bold hover:border-biblical-orange hover:shadow-lg transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" /> Add New Subject
        </button>
      </div>
    </div>
  )
}

export default Step3
