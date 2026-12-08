import type { Task } from '../types/task.ts'
import { dayNumber } from './dateUtils.ts'

export const urgencyLabels = {
  ample: '余裕あり',
  startToday: '今日から着手推奨',
  startOverdue: '着手推奨日超過',
  overdue: '期限超過',
} as const

export function urgency(task: Pick<Task, 'deadline' | 'estimatedDays'>, today: string) {
  if (task.deadline === null || task.estimatedDays === null) return null
  const due = dayNumber(task.deadline)
  const start = due - (task.estimatedDays - 1)
  const current = dayNumber(today)
  const status: keyof typeof urgencyLabels = current > due ? 'overdue'
    : current > start ? 'startOverdue'
    : current === start ? 'startToday'
    : 'ample'
  const startDate = start >= dayNumber('0001-01-01')
    ? new Date(start * 86_400_000).toISOString().slice(0, 10)
    : null
  return { status, startDate }
}

