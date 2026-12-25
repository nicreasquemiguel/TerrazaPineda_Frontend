<template>
  <AppDialog title="Editar usuario" @close="close">
    <form class="space-y-5" @submit.prevent="save">
      <div v-for="field in FIELDS" :key="field.key">
        <label :for="`field-${field.key}`" class="block mb-1.5 text-sm font-semibold text-gray-800">{{ field.label }}</label>
        <input
          :id="`field-${field.key}`"
          v-model="form[field.key]"
          :type="field.type"
          :required="field.required"
          :maxlength="field.maxlength"
          autocomplete="off"
          class="px-3 py-2.5 w-full rounded-lg border focus:ring-2 focus:ring-primary-500 focus:border-primary-500 min-h-[44px]"
          :class="errors[field.key] ? 'border-red-600' : 'border-gray-400'"
          :aria-invalid="!!errors[field.key]"
          :aria-describedby="errors[field.key] ? `error-${field.key}` : undefined"
        />
        <p v-if="errors[field.key]" :id="`error-${field.key}`" class="mt-1 text-sm font-medium text-red-700">{{ errors[field.key] }}</p>
      </div>

      <fieldset>
        <legend class="mb-1.5 text-sm font-semibold text-gray-800">Rol</legend>
        <p v-if="fixedRole" class="text-sm text-gray-700">{{ ROLES[account.role].label }}. {{ fixedRole }}</p>
        <div v-else class="space-y-2">
          <label v-for="(role, key) in ROLES" :key="key" class="block cursor-pointer">
            <input v-model="form.role" type="radio" class="sr-only peer" name="role" :value="key" />
            <span class="block px-4 py-2.5 rounded-lg border-2 border-gray-300 peer-checked:border-primary-600 peer-checked:bg-primary-50 peer-focus-visible:ring-4 peer-focus-visible:ring-primary-300">
              <span class="block font-semibold text-gray-900">{{ role.label }}</span>
              <span class="block text-sm text-gray-600">{{ role.can }}</span>
            </span>
          </label>
        </div>
        <p v-if="errors.role" class="mt-1 text-sm font-medium text-red-700">{{ errors.role }}</p>
      </fieldset>

      <p v-if="error" class="p-3 text-sm font-medium text-red-800 bg-red-50 rounded-lg" role="alert">{{ error }}</p>

      <div v-if="confirmingDelete" class="p-4 bg-red-50 rounded-lg" role="alert">
        <p class="mb-3 font-medium text-red-900">¿Eliminar la cuenta de {{ name }}? No se puede deshacer.</p>
        <div class="flex gap-2">
          <button type="button" class="text-white bg-red-700 btn hover:bg-red-800" :disabled="busy" @click="remove">Sí, eliminar</button>
          <button type="button" class="text-gray-800 bg-white border-gray-300 btn hover:bg-gray-50" @click="confirmingDelete = false">No</button>
        </div>
      </div>

      <div v-else class="flex flex-wrap gap-2 justify-end items-center pt-1">
        <button v-if="!isMe" type="button" class="mr-auto font-semibold text-red-700 min-h-[44px] hover:underline" @click="confirmingDelete = true">Eliminar</button>
        <button type="button" class="text-gray-800 bg-white border-gray-300 btn hover:bg-gray-50" @click="close">Cancelar</button>
        <button type="submit" class="btn-primary" :disabled="busy">{{ busy ? 'Guardando…' : 'Guardar' }}</button>
      </div>
    </form>
  </AppDialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import api from '@/services/api'
import AppDialog from '@/components/admin/AppDialog.vue'
import { useAuthStore } from '@/stores/auth'
import { ROLES } from '@/utils/roles'

const FIELDS = [
  { key: 'first_name', label: 'Nombre', type: 'text', required: true, maxlength: 255 },
  { key: 'last_name', label: 'Apellido', type: 'text', required: true, maxlength: 255 },
  { key: 'email', label: 'Correo', type: 'email', required: true, maxlength: 255 },
  { key: 'phone', label: 'Teléfono', type: 'tel', maxlength: 20 },
]

const props = defineProps({ account: { type: Object, required: true } })
const emit = defineEmits(['close', 'saved', 'deleted'])

const authStore = useAuthStore()
const initial = Object.fromEntries([...FIELDS.map(f => f.key), 'role'].map(key => [key, props.account[key] ?? '']))
const form = ref({ ...initial })
const errors = ref({})
const error = ref('')
const busy = ref(false)
const confirmingDelete = ref(false)

const url = `/api/users/accounts/${props.account.id}/`
const name = `${props.account.first_name} ${props.account.last_name}`.trim() || props.account.email
const isMe = props.account.id === authStore.user?.id
const fixedRole = computed(() => {
  if (isMe) return 'Tu propio rol solo lo puede cambiar otro administrador.'
  if (props.account.is_guest) return 'Podrás cambiarlo cuando esta persona cree su cuenta.'
  return ''
})
const changes = computed(() => Object.fromEntries(Object.entries(form.value).filter(([key, value]) => value !== initial[key])))

function close() {
  if (!Object.keys(changes.value).length || window.confirm('¿Descartar los cambios?')) emit('close')
}

function showErrors(err) {
  const data = err.response?.data
  errors.value = {}
  error.value = ''
  if (err.response?.status === 400 && data) {
    for (const key of Object.keys(initial)) if (data[key]) errors.value[key] = [data[key]].flat()[0]
  }
  if (!Object.keys(errors.value).length) {
    error.value = data?.detail || 'No se pudo guardar. Revisa tu conexión e intenta de nuevo.'
  }
}

async function send(request, event) {
  busy.value = true
  try {
    const { data } = await request()
    emit(event, data || props.account)
  } catch (err) {
    confirmingDelete.value = false
    showErrors(err)
  } finally {
    busy.value = false
  }
}

const save = () => (Object.keys(changes.value).length ? send(() => api.patch(url, changes.value), 'saved') : emit('close'))
const remove = () => send(() => api.delete(url), 'deleted')
</script>
