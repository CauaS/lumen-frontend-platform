import { GoogleGenAI, Type } from '@google/genai'
import type { Question, Difficulty, QuestionType } from '../types'

// Initializing the Gemini client using the environment variable API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY })

export interface LessonContent {
  title: string
  content: string[]
  extraReadings: {
    title: string
    type: 'scripture' | 'topic'
    value: string
  }[]
}

export interface DailyVerse {
  verse: string
  reference: string
  blessing: string
  theme: string
}

const QUIZ_SYSTEM_INSTRUCTION = `
You are a Bible Scholar and educator. 
Your task is to generate highly accurate, educational, and engaging quiz questions.
Follow the JSON schema strictly. Ensure explanations provide biblical context.
`

export const getDailyVerse = async (): Promise<DailyVerse> => {
  try {
    const prompt =
      'Provide a unique and inspiring Bible verse for today. Include its reference and a short, personalized blessing based on the theme of that verse.'

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        verse: { type: Type.STRING },
        reference: { type: Type.STRING },
        blessing: { type: Type.STRING },
        theme: { type: Type.STRING },
      },
      required: ['verse', 'reference', 'blessing', 'theme'],
    }

    // Using gemini-3-flash-preview for simple text generation
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: 'You are a source of daily spiritual inspiration.',
        responseMimeType: 'application/json',
        responseSchema,
      },
    })

    // Directly access text property from the GenerateContentResponse object
    return JSON.parse(response.text || '{}') as DailyVerse
  } catch (error) {
    console.error('Failed to fetch daily verse:', error)
    return {
      verse:
        'The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you.',
      reference: 'Numbers 6:24-25',
      blessing: "May you feel God's presence guiding every step of your journey today.",
      theme: 'Blessing',
    }
  }
}

export const generateQuestionsForSubject = async (
  subject: string,
  difficulty: Difficulty = 'medium',
  allowedTypes: QuestionType[] = ['multiple-choice']
): Promise<Question[]> => {
  try {
    const uniqueTypes = Array.from(new Set(['multiple-choice', ...allowedTypes]))

    const responseSchema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: uniqueTypes },
          text: { type: Type.STRING },
          explanation: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctIndex: { type: Type.INTEGER },
          correctAnswer: { type: Type.STRING },
          pairs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                left: { type: Type.STRING },
                right: { type: Type.STRING },
              },
            },
          },
          correctOrder: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['type', 'text', 'explanation'],
      },
    }

    const prompt = `Generate 5 quiz questions about "${subject}" at a ${difficulty} difficulty level. 
    Use a mix of these types: ${uniqueTypes.join(', ')}. 
    Ensure for multiple-choice there are exactly 4 options. 
    For true-false, options must be ["True", "False"].`

    // Upgraded to gemini-3-pro-preview for complex reasoning task (structured quiz generation)
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: QUIZ_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema,
      },
    })

    // Directly access text property from the GenerateContentResponse object
    const text = response.text
    const data = JSON.parse(text || '[]')
    return data.map((q: any, i: number) => ({
      ...q,
      id: `ai-${Date.now()}-${i}`,
      options: q.type === 'true-false' ? ['True', 'False'] : q.options,
    }))
  } catch (error) {
    console.error('AI Generation Failed:', error)
    return getMockQuestions(subject)
  }
}

export const generateLessonContent = async (
  pathTitle: string,
  subjects: string[]
): Promise<LessonContent> => {
  try {
    const prompt = `Create an educational lesson introduction for a path titled "${pathTitle}". 
        The path covers these subjects: ${subjects.join(', ')}.
        Provide 3-4 detailed paragraphs and 2-3 relevant extra readings (scriptures or topics).`

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        content: { type: Type.ARRAY, items: { type: Type.STRING } },
        extraReadings: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['scripture', 'topic'] },
              value: { type: Type.STRING },
            },
            required: ['title', 'type', 'value'],
          },
        },
      },
      required: ['title', 'content', 'extraReadings'],
    }

    // Upgraded to gemini-3-pro-preview for advanced reasoning and content generation
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: 'You are a biblical scholar creating lesson content.',
        responseMimeType: 'application/json',
        responseSchema,
      },
    })

    // Directly access text property from the GenerateContentResponse object
    const text = response.text
    return JSON.parse(text || '{}') as LessonContent
  } catch (error) {
    console.error('Lesson Generation Failed:', error)
    return {
      title: pathTitle,
      content: [
        'The archives are currently being organized. Please explore the path subjects to begin your journey.',
      ],
      extraReadings: [],
    }
  }
}

function getMockQuestions(subject: string): Question[] {
  return [
    {
      id: 'mock-1',
      type: 'multiple-choice',
      text: `Who is a primary figure in ${subject}?`,
      options: ['Noah', 'Abraham', 'Moses', 'Jesus'],
      correctIndex: 3,
      explanation: 'Jesus is central to the New Testament.',
    },
    {
      id: 'mock-2',
      type: 'fill-blank',
      text: `Who is a primary figure in ${subject}?`,
      correctAnswer: 'Jesus',
      explanation: 'Jesus is central to the New Testament.',
    },
    {
      id: 'mock-3',
      type: 'ordering',
      text: `Who is a primary figure in ${subject}?`,
      correctOrder: ['Noah', 'Abraham', 'Moses', 'Jesus'],
      explanation: 'Jesus is central to the New Testament.',
    },
    {
      id: 'mock-4',
      type: 'matching',
      text: `Who is a primary figure in ${subject}?`,
      correctOrder: ['Flood', 'Covenant', 'Exodus', 'Salvation'],
      options: ['Flood', 'Exodus', 'Salvation', 'Covenant'],
      pairs: [
        { left: 'Noah', right: 'Flood' },
        { left: 'Abraham', right: 'Covenant' },
        { left: 'Moses', right: 'Exodus' },
        { left: 'Jesus', right: 'Salvation' },
      ],
      explanation: 'Jesus is central to the New Testament.',
    },
  ]
}
