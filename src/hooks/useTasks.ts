import { useCallback, useEffect, useState } from 'react'
import { empty, transact, type Snapshot } from '../storage/taskRepository.ts'
import { localDate } from '../utils/dateUtils.ts'
import { resetDaily, saveFields } from '../utils/tasks.ts'
import type { Preferences, TaskFields } from '../types/task.ts'

export function useTasks() {
  const [state, setState] = useState(empty)
  const [today, setToday] = useState(localDate)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  const apply = useCallback(async (change?: Parameters<typeof transact>[0]) => {
    try {
      const next = await transact(change)
      setState(next)
      setToday(localDate())
      setReady(true)
      setError('')
      return true
    } catch {
      setError('端末のデータを読み込み・保存できませんでした。時間をおいて再試行してください。')
      return false
    }
  }, [])

  useEffect(() => {
    let timer: number
    function refresh() {
      window.clearTimeout(timer)
      void apply()
      const midnight = new Date()
      midnight.setHours(24, 0, 0, 0)
      timer = window.setTimeout(refresh, Math.min(60_000, Math.max(100, +midnight - Date.now() + 100)))
    }
    refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('pageshow', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('pageshow', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [apply])

  return {
    state, today, ready, error,
    retry: () => apply(),
    save: (fields: TaskFields, id?: string) => apply((current, now) => ({
      ...current,
      tasks: id === undefined
        ? [...current.tasks, saveFields(fields, undefined, now)]
        : current.tasks.map(task => task.id === id ? saveFields(fields, task, now) : task),
    })),
    toggle: (id: string) => apply((current, now) => ({
      ...current,
      tasks: current.tasks.map(task => task.id === id
        ? saveFields({ ...task, progress: task.completed ? 0 : 100 }, task, now)
        : task),
    })),
    remove: (id: string) => apply(current => ({
      ...current, tasks: current.tasks.filter(task => task.id !== id),
    })),
    prefer: (preferences: Partial<Preferences>) => apply(current => ({
      ...current, preferences: { ...current.preferences, ...preferences },
    })),
    restore: (backup: Snapshot) => apply((_, now) => ({
      ...backup, tasks: backup.tasks.map(task => resetDaily(task, localDate(now))),
    })),
  }
}
