// 12500 or "12500.00" -> "$12,500" (centavos only when there are any)
export function formatMoney(value) {
  const amount = Number(value) || 0
  const decimals = Number.isInteger(amount) ? 0 : 2
  const formatted = Math.abs(amount).toLocaleString('es-MX', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
  return `${amount < 0 ? '-' : ''}$${formatted}`
}
