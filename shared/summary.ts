export type Deadline = { kind: 'date'; date: string } | { kind: 'unknown' } | { kind: 'none' }

export type MeetingTask = {
  title: string
  assignee: string
  deadline: Deadline
}

export type MeetingSummary = {
  summary: string
  tasks: MeetingTask[]
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function isDeadline(value: unknown): value is Deadline {
  if (!isRecord(value)) return false

  return value.kind === 'date'
    ? isCalendarDate(value.date)
    : value.kind === 'unknown' || value.kind === 'none'
}

function isTask(value: unknown): value is MeetingTask {
  return isRecord(value) &&
    isNonEmptyText(value.title) &&
    isNonEmptyText(value.assignee) &&
    isDeadline(value.deadline)
}

export function isMeetingSummary(value: unknown): value is MeetingSummary {
  return isRecord(value) &&
    isNonEmptyText(value.summary) &&
    Array.isArray(value.tasks) &&
    value.tasks.every(isTask)
}
