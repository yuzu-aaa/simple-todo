import { defaults, type Preferences, type Task } from '../types/task.ts'
import { localDate } from '../utils/dateUtils.ts'
import { resetDaily } from '../utils/tasks.ts'

export interface Snapshot { tasks: Task[]; preferences: Preferences }
export const empty: Snapshot = { tasks: [], preferences: defaults }

let connection: Promise<IDBDatabase> | undefined

function open() {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('tasks-app', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('workspace')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }).catch(error => {
    connection = undefined
    throw error
  })
  return connection
}

export async function transact(change?: (state: Snapshot, now: Date) => Snapshot): Promise<Snapshot> {
  const database = await open()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('workspace', 'readwrite')
    const store = transaction.objectStore('workspace')
    const request = store.get('current')
    let next: Snapshot
    let failure: unknown
    request.onsuccess = () => {
      try {
        const now = new Date()
        const today = localDate(now)
        const current: Snapshot = request.result ?? empty
        const tasks = current.tasks.map(task => resetDaily(task, today))
        const reset = tasks.some((task, index) => task !== current.tasks[index])
        const normalized = reset ? { ...current, tasks } : current
        next = change ? change(normalized, now) : normalized
        if (reset || next !== current) store.put(next, 'current')
      } catch (error) {
        failure = error
        transaction.abort()
      }
    }
    transaction.oncomplete = () => resolve(next)
    transaction.onabort = () => reject(failure ?? transaction.error)
  })
}
