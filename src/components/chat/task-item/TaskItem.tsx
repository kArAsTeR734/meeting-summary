import type { MeetingTask } from '../../../shared/summary/types'
import { formatDeadline } from '../../../utils/formatDeadline'
import './TaskItem.css'

export function TaskItem({ task }: { task: MeetingTask }) {
  return (
    <li className="task-item">
      <span className="task-marker" aria-hidden="true" />
      <div>
        <p className="task-title"><strong>{task.assignee}</strong> — {task.title}</p>
        {task.deadline.kind === 'date' && (
          <p className="task-deadline">
            Срок · <time dateTime={task.deadline.date}>{formatDeadline(task.deadline.date)}</time>
          </p>
        )}
        {task.deadline.kind === 'unknown' && <p className="task-deadline">Точная дата не указана</p>}
      </div>
    </li>
  )
}
