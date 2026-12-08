import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseBackup } from '../src/storage/backup.ts'
import { defaults } from '../src/types/task.ts'
import { isDate, localDate } from '../src/utils/dateUtils.ts'
import { filterTasks, sortTasks } from '../src/utils/sortTasks.ts'
import { resetDaily, saveFields } from '../src/utils/tasks.ts'
import { urgency } from '../src/utils/urgency.ts'

const now = new Date(2026, 11, 8, 23, 55)
const task = {
  ...saveFields({
    title: '数学', type: 'daily', priority: 'high', deadline: null, estimatedDays: null, progress: 100,
  }, undefined, now),
  id: 'a',
}

test('日付変更後は毎日タスクの完了と途中の進捗を戻す', () => {
  assert.equal(resetDaily(task, localDate(now)), task)
  const next = resetDaily(task, '2026-12-09')
  assert.equal(next.completed, false)
  assert.equal(next.progress, 0)
  assert.equal(next.lastCompletedDate, '2026-12-08')
  const partial = { ...task, progress: 44, completed: false }
  assert.equal(resetDaily(partial, '2026-12-11').progress, 0)
})

test('一過性タスクは日付をまたいでも変化しない', () => {
  const once = { ...task, type: 'once' }
  assert.equal(resetDaily(once, '2026-12-11'), once)
})

test('進行度100%の保存と取り消しで完了状態を連動させる', () => {
  const undone = saveFields({ ...task, progress: 0 }, task, new Date(2026, 11, 9))
  assert.equal(undone.completed, false)
  assert.equal(undone.lastCompletedDate, '2026-12-08')
  const done = saveFields({ ...undone, progress: 100 }, undone, new Date(2026, 11, 10))
  assert.equal(done.completed, true)
  assert.equal(done.lastCompletedDate, '2026-12-10')
  assert.equal(done.createdAt, task.createdAt)
})

for (const [today, status] of [
  ['2024-02-26', 'ample'], ['2024-02-27', 'startToday'],
  ['2024-02-29', 'startOverdue'], ['2024-03-01', 'overdue'],
]) {
  test('緊急度 ' + status, () => {
    assert.deepEqual(urgency({ deadline: '2024-02-29', estimatedDays: 3 }, today), {
      status, startDate: '2024-02-27',
    })
  })
}

test('所要1日の着手推奨日は期限当日、未設定なら緊急度なし', () => {
  assert.deepEqual(urgency({ deadline: '2024-03-01', estimatedDays: 1 }, '2024-03-01'), {
    status: 'startToday', startDate: '2024-03-01',
  })
  assert.equal(urgency({ deadline: null, estimatedDays: 2 }, '2024-03-01'), null)
  assert.equal(urgency({ deadline: '2024-03-01', estimatedDays: null }, '2024-03-01'), null)
  assert.equal(isDate('2025-02-29'), false)
})

const b = { ...task, id: 'b', priority: 'low', type: 'once', deadline: '2026-12-10',
  estimatedDays: 1, progress: 0, completed: false, createdAt: '2026-12-01T12:00:00.000Z' }
const c = { ...b, id: 'c', priority: 'medium', type: 'daily', deadline: '2026-12-09',
  estimatedDays: 5, progress: 55, createdAt: '2026-12-02T12:00:00.000Z' }
const source = [c, task, b]

for (const [sort, expected] of Object.entries({
  priority: 'acb', deadline: 'cba', progressAsc: 'bca', progressDesc: 'acb',
  daysAsc: 'bca', daysDesc: 'cba', created: 'bca',
})) {
  test('並べ替え ' + sort, () => {
    assert.equal(sortTasks(source, sort).map(item => item.id).join(''), expected)
    assert.deepEqual(source, [c, task, b])
  })
}

test('種類と完了状態による絞り込み', () => {
  assert.deepEqual(filterTasks(source, 'once'), [b])
  assert.deepEqual(filterTasks(source, 'daily'), [c, task])
  assert.deepEqual(filterTasks(source, 'completed'), [task])
  assert.deepEqual(filterTasks(source, 'all'), source)
})

test('バックアップを読み込み、無効な日付・重複ID・不正な設定を拒否する', () => {
  const data = { version: 1, tasks: source, preferences: defaults }
  assert.deepEqual(parseBackup(JSON.stringify(data)), { tasks: source, preferences: defaults })
  assert.throws(() => parseBackup(JSON.stringify({ ...data, tasks: [task, task] })))
  assert.throws(() => parseBackup(JSON.stringify({ ...data, tasks: [{ ...task, deadline: '2026-02-31' }] })))
  assert.throws(() => parseBackup(JSON.stringify({ ...data, preferences: { sort: 'toString', filter: 'all' } })))
  assert.throws(() => parseBackup('{invalid'))
})
