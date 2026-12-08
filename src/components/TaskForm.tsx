import { useEffect, useRef, useState, type FormEvent } from 'react'
import { priorities, taskTypes, type Task, type TaskFields } from '../types/task.ts'
import { isDate } from '../utils/dateUtils.ts'

export function TaskForm({ task, onClose, onSave, onDelete }: {
  task: Task | null
  onClose: () => void
  onSave: (fields: TaskFields) => Promise<boolean>
  onDelete: () => Promise<boolean>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [progress, setProgress] = useState(task?.progress ?? 0)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  async function commit(action: () => Promise<boolean>) {
    setError('')
    setPending(true)
    if (await action()) onClose()
    else {
      setError('変更を保存できませんでした。もう一度お試しください。')
      setPending(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const title = String(data.get('title')).trim()
    const deadline = String(data.get('deadline'))
    const days = String(data.get('days'))
    if (!title || deadline && !isDate(deadline)) {
      setError(!title ? 'タスク名を入力してください。' : '有効な期限を入力してください。')
      return
    }
    void commit(() => onSave({
      title,
      deadline: deadline || null,
      estimatedDays: days ? Number(days) : null,
      priority: data.get('priority') as TaskFields['priority'],
      type: data.get('type') as TaskFields['type'],
      progress,
    }))
  }

  return <dialog ref={dialog} aria-labelledby="form-title" onCancel={event => {
    event.preventDefault()
    if (!pending) onClose()
  }}>
    <form onSubmit={submit}>
      <div className="dialog-header">
        <h2 id="form-title">{task ? 'タスクを編集' : 'タスクを追加'}</h2>
        <button type="button" className="close" onClick={onClose} disabled={pending} aria-label="閉じる">×</button>
      </div>
      <fieldset disabled={pending}>
        <label>タスク名<input autoFocus required name="title" maxLength={200} defaultValue={task?.title} placeholder="やることを入力" /></label>
        <div className="form-grid">
          <label>優先順位<select name="priority" defaultValue={task?.priority ?? 'medium'}>
            {Object.entries(priorities).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
          <label>種類<select name="type" defaultValue={task?.type ?? 'once'}>
            {Object.entries(taskTypes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
          <label>期限<input type="date" name="deadline" max="9999-12-31" defaultValue={task?.deadline ?? ''} /></label>
          <label>残りの所要日数<input type="number" name="days" min="1" max="9999" step="1" inputMode="numeric"
            defaultValue={task?.estimatedDays ?? ''} placeholder="未設定" /></label>
        </div>
        <label className="range-label"><span>進行度 <output>{progress}%</output></span>
          <input type="range" min="0" max="100" value={progress} onChange={event => setProgress(event.target.valueAsNumber)} />
        </label>
        {error && <p role="alert" className="notice">{error}</p>}
        <div className="dialog-actions">
          {task && <button type="button" className="delete" onClick={() => {
            if (window.confirm('「' + task.title + '」を削除しますか？')) void commit(onDelete)
          }}>削除</button>}
          <button type="submit" className="primary">{task ? '保存' : '追加する'}</button>
        </div>
      </fieldset>
    </form>
  </dialog>
}
