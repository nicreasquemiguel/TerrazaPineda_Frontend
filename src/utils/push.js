// Alerts on the phone or computer, even when the site is closed. public/sw.js shows them.
import { ref } from 'vue'
import api from '@/services/api'

const SUBSCRIPTION_URL = '/api/push/subscription/'

export const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) // iPads say they are Macs
export const isMobile = isIOS || /Android/.test(navigator.userAgent)

// An iPhone only allows alerts when the site is opened from its home screen icon
const isInstalled = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
const isSupported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

// checking | unavailable (the server doesn't send alerts) | install | unsupported | blocked | off | on
export const pushState = ref('checking')

let publicKey = ''

async function currentSubscription() {
  const registration = await navigator.serviceWorker.getRegistration()
  return registration ? registration.pushManager.getSubscription() : null
}

export async function checkPush() {
  try {
    publicKey = (await api.get(SUBSCRIPTION_URL)).data.public_key
  } catch {
    publicKey = ''
  }
  if (!publicKey) pushState.value = 'unavailable'
  else if (!isSupported) pushState.value = isIOS && !isInstalled ? 'install' : 'unsupported'
  else if (Notification.permission === 'denied') pushState.value = 'blocked'
  else pushState.value = await currentSubscription() ? 'on' : 'off'
}

// Must run directly from a tap: phones ignore the permission request otherwise
export async function enablePush() {
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    if (permission === 'denied') pushState.value = 'blocked'
    return
  }
  await navigator.serviceWorker.register('/sw.js')
  const registration = await navigator.serviceWorker.ready
  await (await registration.pushManager.getSubscription())?.unsubscribe() // could be from an older key
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: decodeKey(publicKey),
  })
  try {
    await api.post(SUBSCRIPTION_URL, subscription.toJSON())
  } catch (error) {
    await subscription.unsubscribe()
    throw error
  }
  pushState.value = 'on'
  // Shows people what an alert looks like, and that it works
  await registration.showNotification('Avisos activados', {
    body: 'Así te avisaremos de las novedades.',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',
    data: { url: '/perfil?notifications=true' },
  })
}

export async function disablePush() {
  const subscription = await currentSubscription()
  if (subscription) {
    await subscription.unsubscribe()
    // If this fails, the server forgets the device the next time it can't reach it
    await api.delete(SUBSCRIPTION_URL, { data: { endpoint: subscription.endpoint } }).catch(() => {})
  }
  pushState.value = 'off'
}

// After login: this device's alerts go to whoever is using it now
export async function claimDevice() {
  if (!isSupported || Notification.permission !== 'granted') return
  const subscription = await currentSubscription()
  if (subscription) await api.post(SUBSCRIPTION_URL, subscription.toJSON()).catch(() => {})
}

// On logout: the next person to use this device shouldn't see this account's alerts
export async function forgetDevice() {
  if (isSupported) await (await currentSubscription())?.unsubscribe()
  pushState.value = 'checking'
}

function decodeKey(key) {
  const base64 = key.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0))
}
