import type { MeetingSummary, MeetingTask } from '../../shared/summary'
import { formatDeadline } from '../utils/formatDeadline'

function TaskItem({ task }: { task: MeetingTask }) {
  return (
    <li className="task-item">
      <span className="task-marker" aria-hidden="true" />
      <div>
        <p className="task-title"><strong>{task.assignee}</strong> — {task.title}</p>
        {task.deadline.kind === 'date' && (
          <p className="task-deadline">Срок · <time dateTime={task.deadline.date}>{formatDeadline(task.deadline.date)}</time></p>
        )}
        {task.deadline.kind === 'unknown' && <p className="task-deadline">Точная дата не указана</p>}
      </div>
    </li>
  )
}

export function SummaryResult({ result }: { result: MeetingSummary }) {
  return (
    <div className="summary-result">
      <section>
        <h3>Резюме встречи</h3>
        <p className="summary-text">{result.summary}</p>
      </section>
      <section className="result-tasks">
        <h3>Задачи</h3>
        {result.tasks.length ? (
          <ul className="task-list">
            {result.tasks.map((task, index) => <TaskItem key={index} task={task} />)}
          </ul>
        ) : <p className="task-empty">Задач с назначенными ответственными нет</p>}
      </section>
    </div>
  )
}
