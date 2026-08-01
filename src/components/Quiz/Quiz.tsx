import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { Question, Difficulty, QuestionType } from '../../types'
import { PATHS } from '../../constants'
import { generateQuestionsForSubject } from '../../services/geminiService'
import { Loader2 } from 'lucide-react'
import { useSelector, useDispatch } from 'react-redux'
import type { RootState } from '../../store'
import { completeQuiz } from '../../store/userSlice'
import { calculateQuizXp } from '../../utils/xp'
import DifficultySelection from './DifficultySelection/DifficultySelection'
import FinishPopup from './FinishPopup/FinishPopup'
import QuestionComponent from './Question/Question'
import SelectionQuestion from './QuestionTypes/SelectionQuestion'
import FillBlankQuestion from './QuestionTypes/FillBlankQuestion'
import MatchingQuestion from './QuestionTypes/MatchingQuestion'
import OrderingQuestion from './QuestionTypes/OrderingQuestion'

const Quiz: React.FC = () => {
  const { subjectId } = useParams<{ subjectId: string }>()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const user = useSelector((state: RootState) => state.user)
  const { preferences, customPaths } = user

  // 1. Path/Subject Discovery Logic
  const { foundPath, foundSubject, subjectIndex } = useMemo(() => {
    const allPaths = [...PATHS, ...customPaths]
    const path = allPaths.find(p => p.subjects.some(s => s.id === subjectId))
    if (!path) return { foundPath: undefined, foundSubject: undefined, subjectIndex: -1 }

    const index = path.subjects.findIndex(s => s.id === subjectId)
    return { foundPath: path, foundSubject: path.subjects[index], subjectIndex: index }
  }, [subjectId, customPaths])

  // 2. Component State
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [userAnswer, setUserAnswer] = useState<any>(null)
  const [showResult, setShowResult] = useState(false)
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false)
  const [score, setScore] = useState(0)
  const [wrongAttempts, setWrongAttempts] = useState(0)
  const [retryFeedback, setRetryFeedback] = useState<string | null>(null)
  const [quizFinished, setQuizFinished] = useState(false)
  const [finalStats, setFinalStats] = useState({ xp: 0, score: 0 })

  // 3. Data Fetching
  useEffect(() => {
    const fetchQuestions = async () => {
      if (foundSubject?.questions?.length) {
        setQuestions(foundSubject.questions)
        return
      }
      if (!difficulty || !foundSubject) return

      setLoading(true)
      const allowedTypes = [
        'multiple-choice' as QuestionType,
        ...Object.entries(preferences.questionTypes)
          .filter(([_, enabled]) => enabled)
          .map(([type]) => type as QuestionType),
      ]

      const fetched = await generateQuestionsForSubject(
        foundSubject.title,
        difficulty,
        allowedTypes
      )
      setQuestions(fetched)
      setLoading(false)
    }

    fetchQuestions()
  }, [foundSubject, difficulty, preferences.questionTypes])

  // 4. Answer Validation Logic
  const validateAnswer = useCallback((q: Question, answer: any): boolean => {
    if (answer === null || answer === undefined) return false

    switch (q.type) {
      case 'multiple-choice':
      case 'true-false':
      case 'image':
        return answer === q.correctIndex
      case 'fill-blank':
        return (
          typeof answer === 'string' &&
          answer.toLowerCase().trim() === q.correctAnswer?.toLowerCase().trim()
        )
      case 'matching':
        if (!q.pairs) return false
        const userMatches = answer as Record<string, string>
        return (
          q.pairs.length === Object.keys(userMatches).length &&
          q.pairs.every(p => userMatches[p.left] === p.right)
        )
      case 'ordering':
      case 'puzzle':
        return JSON.stringify(answer) === JSON.stringify(q.correctOrder)
      default:
        return false
    }
  }, [])

  const handleCheckAnswer = () => {
    const q = questions[currentIndex]
    const correct = validateAnswer(q, userAnswer)

    // Update state based on correctness
    setIsAnswerCorrect(correct)

    if (correct) {
      setShowResult(true)
      if (wrongAttempts === 0) setScore(s => s + 1)
      setRetryFeedback(null)
    } else {
      const canRetry = preferences.allowRetry && difficulty !== 'hard'
      if (canRetry && !showResult) {
        setWrongAttempts(prev => prev + 1)
        setRetryFeedback('Incorrect. Try again!')
      } else {
        setShowResult(true)
        setRetryFeedback(null)
      }
    }
  }

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1)
      setUserAnswer(null)
      setShowResult(false)
      setIsAnswerCorrect(false)
      setWrongAttempts(0)
      setRetryFeedback(null)
    } else {
      // Calculate Final XP using the centralized utility
      // Standard Subject reward is 100 if not specified
      const earnedXp = calculateQuizXp(
        score,
        questions.length,
        difficulty || 'easy',
        foundSubject?.xpReward || 100
      )

      setFinalStats({ xp: earnedXp, score })
      setQuizFinished(true)
    }
  }

  const handleFinishQuiz = () => {
    dispatch(
      completeQuiz({
        xpEarned: finalStats.xp,
        correctCount: finalStats.score,
        subjectId: foundSubject?.id || '',
      })
    )
    navigate('/')
  }

  // --- Render Views ---

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 p-8 animate-in fade-in">
        <Loader2 className="h-12 w-12 text-biblical-orange animate-spin mb-4" />
        <h3 className="text-xl font-serif text-biblical-text">Consulting the Archives...</h3>
      </div>
    )
  }

  if (quizFinished) {
    return (
      <FinishPopup
        finalStats={finalStats}
        questions={questions}
        handleFinishQuiz={handleFinishQuiz}
      />
    )
  }

  if (!difficulty && (!foundSubject?.questions || foundSubject.questions.length === 0)) {
    return <DifficultySelection setDifficulty={setDifficulty} />
  }

  const currentQ = questions[currentIndex]
  if (!currentQ) return null

  const renderQuestion = () => {
    const props = {
      question: currentQ,
      onAnswer: setUserAnswer,
      disabled: showResult,
      showResult,
      userAnswer,
    }
    switch (currentQ.type) {
      case 'fill-blank':
        return <FillBlankQuestion {...props} />
      case 'matching':
        return <MatchingQuestion {...props} />
      case 'ordering':
      case 'puzzle':
        return <OrderingQuestion {...props} />
      default:
        return <SelectionQuestion {...props} />
    }
  }

  return (
    <QuestionComponent
      foundSubject={foundSubject}
      currentIndex={currentIndex}
      questions={questions}
      currentQ={currentQ}
      retryFeedback={retryFeedback}
      showResult={showResult}
      userAnswer={userAnswer}
      isAnswerCorrect={isAnswerCorrect}
      handleCheckAnswer={handleCheckAnswer}
      handleNextQuestion={handleNextQuestion}
      navigate={navigate}
      renderQuestion={renderQuestion}
    />
  )
}

export default Quiz
