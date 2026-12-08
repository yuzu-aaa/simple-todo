import type { Preferences, Task } from '../types/task.ts'
import { dayNumber } from './dateUtils.ts'

const priority = { high: 0, medium: 1, low: 2 }

function compareOptional(a: number | null, b: number | null, direction = 1) {
  if (a === null) return b === null ? 0 : 1
  if (b === null) return -1
  return direction * (a - b)
}

export function sortTasks(tasks: Task[], order: Preferences['sort']) {
  const compare: Record<Preferences['sort'], (a: Task, b: Task) => number> = {
    priority: (a, b) => priority[a.priority] - priority[b.priority],
    deadline: (a, b) => compareOptional(a.deadline ? dayNumber(a.deadline) : null, b.deadline ? dayNumber(b.deadline) : null),
    progressAsc: (a, b) => a.progress - b.progress,
    progressDesc: (a, b) => b.progress - a.progress,
    daysAsc: (a, b) => compareOptional(a.estimatedDays, b.estimatedDays),
    daysDesc: (a, b) => compareOptional(a.estimatedDays, b.estimatedDays, -1),
    created: (a, b) => a.createdAt.localeCompare(b.createdAt),
  }
  return [...tasks].sort((a, b) => compare[order](a, b) || compare.created(a, b) || a.id.localeCompare(b.id))
}

export function filterTasks(tasks: Task[], filter: Preferences['filter']) {
  if (filter === 'all') return tasks
  return tasks.filter(task => filter === 'completed' ? task.completed : task.type === filter)
}

