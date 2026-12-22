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
