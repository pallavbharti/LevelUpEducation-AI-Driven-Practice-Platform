import type { Subject, EducationLevel, QuestionType, Difficulty, Problem } from '@/data/content'
import { generate, type GeneratedQ } from '@/lib/api'

export interface GeneratedQuestion extends Omit<Problem, 'id'> {
  id: string
}

/**
 * Generate questions via the backend API (/api/generate).
 * Falls back to a helpful error message if the backend is unreachable.
 */
export async function generateQuestions(
  subject: Subject,
  topicName: string, // Changed from educationLevel - this is the actual topic like "GCD & LCM"
  educationLevel: EducationLevel,
  questionType: QuestionType,
  difficulty: Difficulty,
  count: number = 5
): Promise<GeneratedQuestion[]> {
  try {
    const data = await generate.questions({
      topic: topicName, // Use the specific topic name
      module: subject, // Use subject as module
      difficulty,
      count,
      questionType,
      className: educationLevel, // Add education level
    })

    // Map backend response to frontend format
    return data.questions.map((q: GeneratedQ, i: number) => ({
      id: `ai-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 6)}`,
      title: q.question.substring(0, 60) + (q.question.length > 60 ? '...' : ''),
      statement: q.question,
      answer: q.answer,
      steps: q.steps || [],
      difficulty,
      tags: q.tags || [subject, topicName],
      acceptance: 70,
      questionType,
      educationLevel: [educationLevel],
      options: q.options,
    }))
  } catch (error) {
    console.error('AI question generation failed:', error)
    throw new Error(
      error instanceof Error
        ? error.message
        : 'Failed to generate questions. Please try again.'
    )
  }
}

export async function generateSingleQuestion(
  subject: Subject,
  topicName: string,
  educationLevel: EducationLevel,
  questionType: QuestionType,
  difficulty: Difficulty
): Promise<GeneratedQuestion> {
  const questions = await generateQuestions(subject, topicName, educationLevel, questionType, difficulty, 1)
  return questions[0]
}