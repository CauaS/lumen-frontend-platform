import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { createPath } from '../../store/reducers/playerReducer'
import type { Path, Subject, Question } from '@/types'
import {
  ArrowLeft,
  Save,
  ChevronRight,
  Check,
  Image as ImageIcon,
  BookOpen,
  Monitor,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Step1 from './Step1/Step1'
import Step2 from './Step2/Step2'
import Step3 from './Step3/Step3'
import FooterNavigation from './FooterNavigation/FooterNavigation'

const CreationMode: React.FC = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  // Mobile Check
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Step 0: Path Info, 1: Intro Content, 2: Subjects & Questions
  const [step, setStep] = useState(0)
  const [showToast, setShowToast] = useState(false)

  // Path Data
  const [pathTitle, setPathTitle] = useState('')
  const [pathDesc, setPathDesc] = useState('')
  const [pathImage, setPathImage] = useState('https://picsum.photos/400/200?grayscale')

  // Intro Content (Paragraphs)
  const [introParagraphs, setIntroParagraphs] = useState<string[]>([''])

  // Subjects
  const [subjects, setSubjects] = useState<Subject[]>([])

  // Helpers
  const handleAddParagraph = () => setIntroParagraphs([...introParagraphs, ''])

  const handleParagraphChange = (idx: number, val: string) => {
    const newP = [...introParagraphs]
    newP[idx] = val
    setIntroParagraphs(newP)
  }
  const handleRemoveParagraph = (idx: number) => {
    setIntroParagraphs(introParagraphs.filter((_, i) => i !== idx))
  }
  const handleAddSubject = () => {
    const newSubject: Subject = {
      id: `custom-subj-${Date.now()}`,
      title: 'New Subject',
      description: 'Description of this topic',
      isLocked: true, // Logic in dashboard handles unlocking
      completed: false,
      xpReward: 50,
      questions: [],
    }
    setSubjects([...subjects, newSubject])
  }

  const updateSubject = (idx: number, field: keyof Subject, val: any) => {
    setSubjects(prev => {
      const newSubjects = [...prev]
      newSubjects[idx] = { ...newSubjects[idx], [field]: val }
      return newSubjects
    })
  }

  const handleAddQuestion = (subjectIdx: number) => {
    const newQ: Question = {
      id: `q-${Date.now()}`,
      type: 'multiple-choice',
      text: 'Write your question here...',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctIndex: 0,
      explanation: 'Explain why the answer is correct.',
    }

    setSubjects(prev => {
      const newSubjects = [...prev]
      const subject = { ...newSubjects[subjectIdx] }
      subject.questions = [...(subject.questions || []), newQ]
      newSubjects[subjectIdx] = subject
      return newSubjects
    })
  }

  const handleRemoveQuestion = (subjectIdx: number, questionIdx: number) => {
    setSubjects(prev => {
      const newSubjects = [...prev]
      const subject = { ...newSubjects[subjectIdx] }
      if (subject.questions) {
        subject.questions = subject.questions.filter((_, i) => i !== questionIdx)
      }
      newSubjects[subjectIdx] = subject
      return newSubjects
    })
  }

  const updateQuestion = (subIdx: number, qIdx: number, field: keyof Question, val: any) => {
    setSubjects(prev => {
      const newSubjects = [...prev]
      const subject = { ...newSubjects[subIdx] }
      if (!subject.questions) return prev

      const questions = [...subject.questions]
      questions[qIdx] = { ...questions[qIdx], [field]: val }
      subject.questions = questions
      newSubjects[subIdx] = subject
      return newSubjects
    })
  }

  const updateOption = (subIdx: number, qIdx: number, optIdx: number, val: string) => {
    setSubjects(prev => {
      const newSubjects = [...prev]
      const subject = { ...newSubjects[subIdx] }
      if (!subject.questions) return prev

      const questions = [...subject.questions]
      const question = { ...questions[qIdx] }
      const options = [...(question.options || [])]
      options[optIdx] = val
      question.options = options
      questions[qIdx] = question
      subject.questions = questions
      newSubjects[subIdx] = subject
      return newSubjects
    })
  }

  const handleSavePath = () => {
    if (!pathTitle) return

    const newPath: Path = {
      id: `custom-path-${Date.now()}`,
      title: pathTitle,
      description: pathDesc,
      image: pathImage,
      isCustom: true,
      introContent: introParagraphs.filter(p => p.trim().length > 0),
      subjects: subjects.map((s, i) => ({
        ...s,
        // Force first subject to be effectively unlocked by logic, others locked
        isLocked: i > 0,
      })),
    }

    dispatch(createPath(newPath))
    setShowToast(true)
    setTimeout(() => {
      navigate('/')
    }, 2000)
  }

  if (isMobile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center animate-in fade-in">
        <div className="w-20 h-20 bg-biblical-highlight rounded-full flex items-center justify-center mb-6">
          <Monitor className="w-10 h-10 text-biblical-orange" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-biblical-text mb-3">
          Desktop Experience Required
        </h2>
        <p className="text-biblical-muted mb-8 max-w-sm mx-auto">
          To ensure the best experience while crafting detailed paths and quizzes, the Creation
          Studio is only available on desktop devices.
        </p>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-3 bg-biblical-text text-biblical-main rounded-xl font-bold shadow-lg hover:opacity-90 transition-opacity"
        >
          Back to Dashboard
        </button>
      </div>
    )
  }

  const steps = [
    { title: 'Path Details', icon: ImageIcon },
    { title: 'Introduction', icon: BookOpen },
    { title: 'Quizzes', icon: Check },
  ]

  return (
    <div className="max-w-4xl mx-auto pb-20 animate-in fade-in relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center text-biblical-muted hover:text-biblical-text"
        >
          <ArrowLeft className="w-5 h-5 mr-2" /> Cancel
        </button>
        <h1 className="text-2xl font-serif font-bold text-biblical-text">Create New Path</h1>
        <div className="w-20"></div> {/* Spacer */}
      </div>

      {/* Progress Stepper */}
      <div className="flex justify-center mb-10 px-4">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center">
            <div
              className={`flex flex-col items-center gap-2 ${step >= i ? 'text-biblical-orange' : 'text-biblical-muted opacity-50'}`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${step >= i ? 'border-biblical-orange bg-biblical-orange/10' : 'border-current'}`}
              >
                <s.icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold uppercase">{s.title}</span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`w-12 h-0.5 mx-4 ${step > i ? 'bg-biblical-orange' : 'bg-biblical-border'}`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Content Area */}
      <div className="bg-biblical-card border border-biblical-border rounded-2xl shadow-xl overflow-hidden min-h-[500px] flex flex-col">
        {/* Step 1: Basic Info */}
        {step === 0 && (
          <Step1
            pathTitle={pathTitle}
            setPathTitle={setPathTitle}
            pathDesc={pathDesc}
            setPathDesc={setPathDesc}
            pathImage={pathImage}
            setPathImage={setPathImage}
          />
        )}

        {/* Step 2: Introduction Content */}
        {step === 1 && (
          <Step2
            introParagraphs={introParagraphs}
            handleParagraphChange={handleParagraphChange}
            handleRemoveParagraph={handleRemoveParagraph}
            handleAddParagraph={handleAddParagraph}
          />
        )}

        {/* Step 3: Subjects & Quizzes */}
        {step === 2 && (
          <Step3
            subjects={subjects}
            setSubjects={setSubjects}
            updateSubject={updateSubject}
            handleAddSubject={handleAddSubject}
            handleRemoveQuestion={handleRemoveQuestion}
            handleAddQuestion={handleAddQuestion}
            updateQuestion={updateQuestion}
            updateOption={updateOption}
          />
        )}

        {/* Footer Navigation */}
        <FooterNavigation step={step} setStep={setStep} handleSavePath={handleSavePath} />
      </div>

      {/* Success Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-10 left-1/2 transform -translate-x-1/2 md:left-auto md:right-10 md:translate-x-0 z-50 bg-green-600 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 font-bold border border-green-400/30 backdrop-blur-md"
          >
            <div className="bg-white/20 p-2 rounded-full">
              <Check className="w-5 h-5" />
            </div>
            <div>
              <p>Path Created Successfully!</p>
              <p className="text-xs text-green-100 font-normal">Redirecting to dashboard...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default CreationMode
