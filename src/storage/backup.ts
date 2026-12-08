import { filters, priorities, sorts, taskTypes, type Task } from '../types/task.ts'
import { isDate, localDate } from '../utils/dateUtils.ts'
import type { Snapshot } from './taskRepository.ts'

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasKey(elements: object, key: unknown) {
  return typeof key === 'string' && Object.hasOwn(elements, key)
}

function isTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const date = new Date(value)
  return Number.isFinite(+date) && date.toISOString() === value
}

function isTask(value: unknown): value is Task {
  if (!isObject(value)) return false
  return typeof value.id === 'string' && value.id.trim().length > 0
    && typeof value.title === 'string' && value.title.trim().length > 0 && value.title.length <= 200
    && (value.deadline === null || isDate(value.deadline))
    && hasKey(priorities, value.priority) && hasKey(taskTypes, value.type)
    && typeof value.progress === 'number' && Number.isInteger(value.progress)
    && value.progress >= 0 && value.progress <= 100 && value.completed === (value.progress === 100)
    && (value.estimatedDays === null || typeof value.estimatedDays === 'number'
      && Number.isInteger(value.estimatedDays) && value.estimatedDays > 0 && value.estimatedDays <= 9999)
    && isTimestamp(value.createdAt) && isTimestamp(value.updatedAt)
    && (value.lastCompletedDate === null || isDate(value.lastCompletedDate))
}

export function parseBackup(text: string): Snapshot {
  const data: unknown = JSON.parse(text)
  if (!isObject(data) || data.version !== 1 || !Array.isArray(data.tasks) || !data.tasks.every(isTask)
    || new Set(data.tasks.map(task => task.id)).size !== data.tasks.length
    || !isObject(data.preferences) || !hasKey(filters, data.preferences.filter)
    || !hasKey(sorts, data.preferences.sort)) {
    throw new Error('無効なバックアップ形式です。')
  }
  return { tasks: data.tasks, preferences: data.preferences as Snapshot['preferences'] }
}

export function downloadBackup(state: Snapshot) {
  const file = new Blob([JSON.stringify({ version: 1, ...state }, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'tasks-' + localDate() + '.json'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
