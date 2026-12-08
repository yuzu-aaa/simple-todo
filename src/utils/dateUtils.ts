export function localDate(date = new Date()) {
  return [
    String(date.getFullYear()).padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value
}

export function dayNumber(date: string) {
  return Date.parse(date + 'T00:00:00Z') / 86_400_000
}

export function shortDate(date: string, today: string) {
  const [year, month, day] = date.split('-')
  return (year === today.slice(0, 4) ? '' : year + '/') + Number(month) + '/' + Number(day)
}
