export function formatDeadline(date: string): string {
  const [year, month, day] = date.split('-')
  return `${day}.${month}.${year}`
}
