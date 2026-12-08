import { useRegisterSW } from 'virtual:pwa-register/react'
import { useState, type ChangeEvent } from 'react'
import { ListControls } from './components/ListControls.tsx'
import { TaskForm } from './components/TaskForm.tsx'
import { TaskList } from './components/TaskList.tsx'
import { useTasks } from './hooks/useTasks.ts'
import { downloadBackup, parseBackup } from './storage/backup.ts'
import { filterTasks, sortTasks } from './utils/sortTasks.ts'

export default function App() {
  const model = useTasks()
  const { needRefresh: [updateReady], updateServiceWorker } = useRegisterSW()
  const { tasks, preferences } = model.state
  const [editor, setEditor] = useState<string | null>(null)
  const [transferMessage, setTransferMessage] = useState('')
  const [restoring, setRestoring] = useState(false)
  const openTasks = tasks.filter(task => !task.completed).length
  const visible = sortTasks(filterTasks(tasks, preferences.filter), preferences.sort)
  const edited = tasks.find(task => task.id === editor)

  async function restore(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    setTransferMessage('')
    setRestoring(true)
    try {
      const backup = parseBackup(await file.text())
      if (!window.confirm('バックアップを復元しますか？現在のタスクと表示設定が置き換わります。')) return
      if (await model.restore(backup)) setTransferMessage('バックアップを復元しました。')
    } catch {
      setTransferMessage('読み込めませんでした。有効なバックアップJSONを選択してください。')
    } finally {
      setRestoring(false)
    }
  }

  return <main className="workspace">
    <header className="masthead">
      <div>
        <h1>Tasks<span>.</span></h1>
        {model.ready && <p className="remaining" aria-live="polite">未完了 <strong>{openTasks}</strong> 件</p>}
      </div>
      <button className="primary add" type="button" disabled={!model.ready || restoring}
        onClick={() => setEditor('')}><span aria-hidden="true">＋</span> 追加</button>
    </header>
    {updateReady && <p className="update" role="status">アプリの更新があります。 <button disabled={editor !== null || restoring} onClick={() => { void updateServiceWorker(true) }}>更新する</button></p>}
    {model.error && <div className="notice" role="alert">{model.error} <button onClick={model.retry}>再試行</button></div>}
    {model.ready ? <>
      <ListControls value={preferences} onChange={model.prefer} />
      <TaskList tasks={visible} today={model.today} onEdit={task => setEditor(task.id)} onToggle={model.toggle} />
      {!visible.length && <div className="empty">
        <span className="empty-icon" aria-hidden="true">✓</span>
        <p>{tasks.length ? '該当するタスクはありません' : 'タスクはまだありません'}</p>
        {!tasks.length && <button className="text-button" onClick={() => setEditor('')}>最初のタスクを追加</button>}
      </div>}
      <footer>
        <details>
          <summary>バックアップ</summary>
          <div className="backup">
            <button onClick={() => {
              downloadBackup(model.state)
              setTransferMessage('')
            }}>JSONを書き出す</button>
            <label className={'file-button' + (restoring ? ' disabled' : '')}>
              JSONから復元<input type="file" accept=".json,application/json" disabled={restoring} onChange={restore} />
            </label>
          </div>
          {transferMessage && <p role="status">{transferMessage}</p>}
        </details>
      </footer>
    </> : !model.error && <p role="status">読み込み中…</p>}
    {(editor === '' || edited) && <TaskForm key={edited?.type === 'daily' ? edited.id + model.today : edited?.id ?? 'new'} task={edited ?? null}
      onClose={() => setEditor(null)} onSave={fields => model.save(fields, edited?.id)}
      onDelete={() => edited ? model.remove(edited.id) : Promise.resolve(false)} />}
  </main>
}


