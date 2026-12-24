import api from './api'

const URL = '/api/bookings/bookings/'

let unanswered = '' // the last booking we sent without finding out whether it was saved

export const isDateTaken = (error) => String(error.response?.data?.start_datetime).includes('not available')

// If the connection drops before the answer arrives, the booking may be saved anyway, and sending
// it again would only find its own date taken. So before failing, check whether it is there.
export async function createBooking(data, packageName) {
  const attempt = JSON.stringify(data)
  try {
    const { data: booking } = await api.post(URL, data)
    return booking
  } catch (error) {
    const noAnswer = !error.response || error.response.status >= 500
    if (noAnswer || (attempt === unanswered && isDateTaken(error))) {
      unanswered = attempt
      const booking = await findBooking(data, packageName).catch(() => null)
      if (booking) return booking
    }
    throw error
  }
}

async function findBooking({ start_datetime, description }, packageName) {
  const day = start_datetime.slice(0, 10)
  const { data } = await api.get(URL, {
    params: { start_from: `${day}T00:00:00`, start_to: `${day}T23:59:59` },
    timeout: 10000,
  })
  return data.results.find(b =>
    !['cancelado', 'rechazado'].includes(b.status) &&
    b.package_name === packageName &&
    (b.description || '').trim() === description.trim()
  )
}
