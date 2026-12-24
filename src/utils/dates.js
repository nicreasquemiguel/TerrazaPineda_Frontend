// Booking dates travel as the venue's own calendar day, with no UTC conversion.
// toISOString() must not be used for this: it moves the day depending on the
// browser's time zone (10 p.m. in Mexico City is already tomorrow in UTC).

// Date (or anything Date can parse) -> "2027-02-10", using the day the user sees
export function toDateString(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value // already a plain day
  const d = value instanceof Date ? value : new Date(value)
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

// "2027-02-10" -> "2027-02-10T00:00:00". Without an offset, the backend reads it in the venue's time zone
export function toVenueDateTime(dateStr, time = '00:00') {
  return `${dateStr}T${time}:00`
}

// ("2027-02-28", 1) -> "2027-03-01"
export function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return toDateString(new Date(y, m - 1, d + days))
}

// ("2027-02-10") -> Date at local midnight, to show a plain day or read its weekday
export function parseDay(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// Moves a booking to another day, keeping its hours. Takes the datetimes as the
// backend returns them ("2027-01-16T10:00:00-06:00", already in venue time).
export function moveBookingToDate(startDatetime, endDatetime, newDateStr) {
  const nights = Math.round(
    (Date.parse(endDatetime.slice(0, 10)) - Date.parse(startDatetime.slice(0, 10))) / 86400000
  )
  return {
    start_datetime: toVenueDateTime(newDateStr, startDatetime.slice(11, 16)),
    end_datetime: toVenueDateTime(addDays(newDateStr, nights), endDatetime.slice(11, 16)),
  }
}
