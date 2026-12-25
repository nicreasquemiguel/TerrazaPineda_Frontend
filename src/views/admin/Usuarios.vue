<template>
  <AdminPage title="Usuarios" subtitle="Quién tiene cuenta y qué puede hacer en el panel.">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
      <input
        v-model="search"
        type="search"
        aria-label="Buscar usuario"
        placeholder="Buscar por nombre, correo o teléfono"
        class="px-3 w-full bg-white rounded-lg border border-gray-400 min-h-[44px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:max-w-sm"
      />
      <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrar por rol">
        <button
          v-for="option in FILTERS"
          :key="option.key"
          type="button"
          class="px-4 text-sm font-semibold rounded-full border min-h-[44px]"
          :class="role === option.key ? 'text-white bg-primary-600 border-primary-600' : 'text-gray-700 bg-white border-gray-300 hover:border-primary-600'"
          :aria-pressed="role === option.key"
          @click="role = option.key"
        >{{ option.label }}</button>
      </div>
    </div>

    <p v-if="loading && !accounts.length" class="py-10 text-center text-gray-600">Cargando…</p>
    <div v-else-if="message" class="p-6 text-center bg-white rounded-xl border border-gray-200" role="alert">
      <p class="mb-4 text-gray-800">{{ message }}</p>
      <button type="button" class="btn-secondary" @click="load()">Reintentar</button>
    </div>
    <p v-else-if="!accounts.length" class="p-10 text-center text-gray-700 bg-white rounded-xl border border-gray-200">No encontramos a nadie.</p>

    <template v-else>
      <p class="text-sm text-gray-600" role="status">{{ plural(total, 'usuario', 'usuarios') }}</p>
      <ul class="bg-white rounded-xl border border-gray-200 divide-y divide-gray-200">
        <li v-for="account in accounts" :key="account.id" class="flex gap-4 items-center px-4 py-3">
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap gap-2 items-center">
              <span class="font-semibold text-gray-900">{{ nameOf(account) }}</span>
              <span v-if="account.role !== 'client'" class="px-2 py-0.5 text-xs font-semibold rounded-full" :class="account.role === 'admin' ? 'text-white bg-primary-700' : 'text-primary-800 bg-primary-100'">{{ ROLES[account.role].label }}</span>
              <span v-if="account.is_guest" class="px-2 py-0.5 text-xs font-semibold text-gray-800 bg-gray-200 rounded-full">Sin cuenta todavía</span>
            </div>
            <p class="text-sm text-gray-600 break-words">{{ details(account) }}</p>
          </div>
          <button type="button" class="px-3 font-semibold rounded-lg shrink-0 min-h-[44px] text-primary-700 hover:bg-primary-50" :aria-label="`Editar ${nameOf(account)}`" @click="editing = account">Editar</button>
        </li>
      </ul>
      <button v-if="accounts.length < total" type="button" class="btn-secondary" :disabled="loading" @click="load(accounts.length)">{{ loading ? 'Cargando…' : 'Ver más' }}</button>
    </template>

    <AccountForm v-if="editing" :account="editing" @close="editing = null" @saved="onSaved" @deleted="onDeleted" />
  </AdminPage>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import AccountForm from '@/components/admin/AccountForm.vue'
import AdminPage from '@/components/admin/AdminPage.vue'
import { useAuthStore } from '@/stores/auth'
import { ROLES } from '@/utils/roles'
import { plural } from '@/utils/text'

const FILTERS = [
  { key: '', label: 'Todos' },
  { key: 'admin', label: 'Administradores' },
  { key: 'staff', label: 'Staff' },
  { key: 'client', label: 'Clientes' },
]

const authStore = useAuthStore()
const toast = useToast()
const accounts = ref([])
const total = ref(0)
const search = ref('')
const role = ref('')
const loading = ref(false)
const message = ref('')
const editing = ref(null)

const nameOf = (account) => `${account.first_name} ${account.last_name}`.trim() || account.email
const details = (account) => [
  // The address the site makes up for a client who only left a phone
  account.email.endsWith('@terrazapineda.local') ? '' : account.email,
  account.phone,
  account.events ? plural(account.events, 'evento', 'eventos') : '',
].filter(Boolean).join(' · ')

let latest = 0
async function load(offset = 0) {
  const request = ++latest
  loading.value = true
  message.value = ''
  try {
    const params = { search: search.value.trim() || undefined, role: role.value || undefined, offset }
    const { data } = await api.get('/api/users/accounts/', { params })
    if (request !== latest) return // an older search that answered late
    accounts.value = offset ? [...accounts.value, ...data.results] : data.results
    total.value = data.count
  } catch (err) {
    if (request !== latest) return
    accounts.value = []
    message.value = err.response?.data?.detail || 'No pudimos cargar la lista. Revisa tu conexión.'
  } finally {
    if (request === latest) loading.value = false
  }
}

let timer
watch(search, () => {
  clearTimeout(timer)
  timer = setTimeout(() => load(), 300)
})
watch(role, () => load(), { immediate: true })
onBeforeUnmount(() => clearTimeout(timer))

function onSaved(saved) {
  editing.value = null
  toast.success('Cambios guardados.')
  if (saved.id === authStore.user?.id) authStore.fetchUser()
  load()
}

function onDeleted(account) {
  editing.value = null
  toast.success(`Se eliminó la cuenta de ${nameOf(account)}.`)
  load()
}
</script>
