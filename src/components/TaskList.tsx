import { priorities, taskTypes, type Task } from '../types/task.ts'
import { shortDate } from '../utils/dateUtils.ts'
import { urgency, urgencyLabels } from '../utils/urgency.ts'

function ProgressBar({ value }: { value: number }) {
  return <span className="progress">
    <progress max={100} value={value} aria-label="進行度" />
    <span>{value}%</span>
  </span>
}

function TaskItem({ task, today, edit, toggle }: {
  task: Task
  today: string
  edit: () => void
  toggle: () => void
}) {
  const timing = urgency(task, today)
  return <div className={'task-row' + (task.completed ? ' completed' : '')}>
    <label className="check">
      <input type="checkbox" checked={task.completed} onChange={toggle} aria-label={task.title + 'の完了状態'} />
    </label>
    <button type="button" className="task-edit" onClick={edit} aria-label={task.title + 'を編集'}>
      <span className="task-title">{task.title}</span>
      <span className="deadline"><span className="mobile-label">期限 </span>
        {task.deadline ? shortDate(task.deadline, today) : '―'}
      </span>
      <span className={'priority ' + task.priority} aria-label={'優先順位 ' + priorities[task.priority]}>
        {priorities[task.priority]}
      </span>
      <span className="task-type">{taskTypes[task.type]}</span>
      <ProgressBar value={task.progress} />
      <span className="days">{task.estimatedDays === null ? '―' : '約' + task.estimatedDays + '日'}</span>
      {timing && !task.completed && <span className={'urgency ' + timing.status}>
        {urgencyLabels[timing.status]}
        {timing.startDate && <span> · 着手目安 {shortDate(timing.startDate, today)}</span>}
      </span>}
    </button>
  </div>
}

export function TaskList({ tasks, today, onEdit, onToggle }: {
  tasks: Task[]
  today: string
  onEdit: (task: Task) => void
  onToggle: (id: string) => void
}) {
  return <section className="task-list" aria-label="タスク一覧">
    <div className="list-head" aria-hidden="true">
      <span>完了</span><span>タスク名</span><span>期限</span><span>優先順位</span>
      <span>種類</span><span>進行度</span><span>所要日数</span>
    </div>
    {tasks.map(task => <TaskItem key={task.id} task={task} today={today}
      edit={() => onEdit(task)} toggle={() => onToggle(task.id)} />)}
  </section>
}


