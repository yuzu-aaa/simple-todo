import type { Task, TaskFields } from '../types/task.ts'
import { localDate } from './dateUtils.ts'

export function resetDaily(task: Task, today: string): Task {
  if (task.type !== 'daily' || task.progress === 0 && !task.completed) return task
  if (localDate(new Date(task.updatedAt)) === today) return task
  return { ...task, progress: 0, completed: false }
}

export function saveFields(fields: TaskFields, previous?: Task, now = new Date()): Task {
  const completed = fields.progress === 100
  const timestamp = now.toISOString()
  return {
    ...fields,
    id: previous?.id ?? crypto.randomUUID(),
    title: fields.title.trim(),
    completed,
    createdAt: previous?.createdAt ?? timestamp,
    updatedAt: timestamp,
    lastCompletedDate: completed && !previous?.completed
      ? localDate(now)
      : previous?.lastCompletedDate ?? null,
  }
}
