import type { MeetingSummary } from '../../../shared/summary/types'
import { TaskItem } from '../task-item/TaskItem'
import './SummaryResult.css'

export function SummaryResult({ result }: { result: MeetingSummary }) {
  return (
    <div className="summary-result">
      <section>
        <h2>Резюме встречи</h2>
        <p className="summary-text">{result.summary}</p>
      </section>
      <section className="result-tasks">
        <h2>Задачи</h2>
        {result.tasks.length ? (
          <ul className="task-list">
            {result.tasks.map((task, index) => <TaskItem key={index} task={task} />)}
          </ul>
        ) : <p className="task-empty">Задач с назначенными ответственными нет</p>}
      </section>
    </div>
  )
}
