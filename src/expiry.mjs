const monthLabel = new Intl.DateTimeFormat('pt-BR', {
  month: 'long', year: 'numeric', timeZone: 'UTC',
})

export function expiryInfo(value, today) {
  if (!value) return null
  const [year, month] = value.split('-').map(Number)
  // Dia zero do mês seguinte. Compare dias de calendário, sem variações de horário.
  const lastDay = Date.UTC(year, month, 0)
  const currentDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  const days = (lastDay - currentDay) / 86400000
  const status = days < 0 ? 'expired' : days <= 30 ? 'soon' : null
  return { label: monthLabel.format(lastDay), status }
}
