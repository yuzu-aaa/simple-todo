export const priorities = { high: '高', medium: '中', low: '低' } as const
export const taskTypes = { once: '一過性', daily: '毎日' } as const
export const filters = { all: 'すべて', once: '一過性', daily: '毎日', completed: '完了済み' } as const
export const sorts = {
  priority: '優先順位順',
  deadline: '期限が近い順',
  progressAsc: '進行度が低い順',
  progressDesc: '進行度が高い順',
  daysAsc: '所要日数が短い順',
  daysDesc: '所要日数が長い順',
  created: '作成日時順',
} as const

export interface Task {
  id: string
  title: string
  deadline: string | null
  priority: keyof typeof priorities
  type: keyof typeof taskTypes
  progress: number
  estimatedDays: number | null
  completed: boolean
  createdAt: string
  updatedAt: string
  lastCompletedDate: string | null
}

export type TaskFields = Pick<Task, 'title' | 'deadline' | 'priority' | 'type' | 'progress' | 'estimatedDays'>
export type Preferences = { filter: keyof typeof filters; sort: keyof typeof sorts }
export const defaults: Preferences = { filter: 'all', sort: 'priority' }
