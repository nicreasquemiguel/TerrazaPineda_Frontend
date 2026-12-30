<template>
  <AppDialog :title="title" :wide="section.wide" @close="close">
    <form class="space-y-5" @submit.prevent="save">
      <div v-for="field in visibleFields" :key="field.key">
        <!-- Icon and choice fields are groups of radio buttons -->
        <fieldset v-if="field.type === 'icon' || field.type === 'choice'">
          <legend class="mb-1.5 text-sm font-semibold text-gray-800">{{ field.label }}</legend>
          <div v-if="field.type === 'choice'" class="flex flex-wrap gap-2">
            <label v-for="option in field.options" :key="option.value" class="cursor-pointer">
              <input v-model="form[field.key]" type="radio" class="sr-only peer" :name="field.key" :value="option.value" />
              <span class="flex items-center px-4 font-medium text-gray-700 rounded-lg border-2 border-gray-300 min-h-[44px] peer-checked:border-primary-600 peer-checked:bg-primary-50 peer-checked:text-primary-800 peer-focus-visible:ring-4 peer-focus-visible:ring-primary-300">{{ option.label }}</span>
            </label>
          </div>
          <div v-else class="flex flex-wrap gap-2">
            <label v-for="icon in iconOptions(field)" :key="icon" class="cursor-pointer">
              <input v-model="form[field.key]" type="radio" class="sr-only peer" :name="field.key" :value="icon" />
              <span class="flex justify-center items-center w-11 h-11 text-gray-700 rounded-lg border-2 border-gray-300 peer-checked:border-primary-600 peer-checked:bg-primary-50 peer-checked:text-primary-800 peer-focus-visible:ring-4 peer-focus-visible:ring-primary-300">
                <CatalogIcon v-if="icon" :icon="icon" />
                <span v-else class="text-xs">Sin</span>
                <span class="sr-only">{{ icon ? icon.replace(/^(mdi:|fa-solid fa-)/, '') : 'Sin ícono' }}</span>
              </span>
            </label>
          </div>
        </fieldset>

        <template v-else>
          <label :for="`field-${field.key}`" class="block mb-1.5 text-sm font-semibold text-gray-800">{{ field.label }}</label>
          <div v-if="field.type === 'rule'" class="mb-2">
            <p :id="`help-${field.key}`" class="mb-2 text-sm text-gray-600">Inserta un valor de Configuración para que el texto se actualice solo:</p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="item in RULE_VALUES"
                :key="item.token"
                type="button"
                class="px-3 text-sm font-medium rounded-lg border min-h-[44px] text-primary-800 border-primary-200 bg-primary-50 hover:border-primary-600"
                @click="insertValue(field.key, item.token)"
              >{{ item.label }}</button>
            </div>
          </div>
          <div class="relative">
            <span v-if="field.type === 'money'" class="absolute left-3 top-1/2 text-gray-600 -translate-y-1/2" aria-hidden="true">$</span>
            <component
              :is="field.type === 'textarea' || field.type === 'rule' ? 'textarea' : 'input'"
              :id="`field-${field.key}`"
              :ref="el => (inputs[field.key] = el)"
              :value="form[field.key]"
              v-bind="inputAttrs(field)"
              class="py-2.5 w-full rounded-lg border focus:ring-2 focus:ring-primary-500 focus:border-primary-500 min-h-[44px]"
              :class="[field.type === 'money' ? 'pl-7 pr-3' : 'px-3', errors[field.key] ? 'border-red-600' : 'border-gray-400', field.uppercase ? 'uppercase placeholder:normal-case' : '']"
              :aria-invalid="!!errors[field.key]"
              :aria-describedby="describedBy(field)"
              @input="form[field.key] = $event.target.value"
            />
            <span v-if="field.type === 'percent'" class="absolute right-3 top-1/2 text-gray-600 -translate-y-1/2" aria-hidden="true">%</span>
          </div>
          <p v-if="field.help" :id="`help-${field.key}`" class="mt-1 text-sm text-gray-600">{{ field.help }}</p>
        </template>
        <p v-if="errors[field.key]" :id="`error-${field.key}`" class="mt-1 text-sm font-medium text-red-700">{{ errors[field.key] }}</p>

        <div v-if="field.type === 'rule' && form[field.key]" class="p-3 mt-3 rounded-lg bg-sand">
          <p class="mb-1 text-sm font-semibold text-gray-800">Así lo verá el cliente</p>
          <p class="text-sm text-gray-700 whitespace-pre-line">{{ fillRuleValues(form[field.key], venueConfig) }}</p>
        </div>
      </div>

      <p v-if="error" class="p-3 text-sm font-medium text-red-800 bg-red-50 rounded-lg" role="alert">{{ error }}</p>

      <div v-if="confirmingDelete" class="p-4 bg-red-50 rounded-lg" role="alert">
        <p class="mb-3 font-medium text-red-900">¿Eliminar "{{ section.name(item) }}"? No se puede deshacer.</p>
        <div class="flex gap-2">
          <button type="button" class="text-white bg-red-700 btn hover:bg-red-800" :disabled="busy" @click="remove">Sí, eliminar</button>
          <button type="button" class="text-gray-800 bg-white border-gray-300 btn hover:bg-gray-50" @click="confirmingDelete = false">No</button>
        </div>
      </div>

      <div v-else class="flex flex-wrap gap-2 justify-end items-center pt-1">
        <button v-if="canDelete" type="button" class="mr-auto font-semibold text-red-700 min-h-[44px] hover:underline" @click="confirmingDelete = true">Eliminar</button>
        <button type="button" class="text-gray-800 bg-white border-gray-300 btn hover:bg-gray-50" @click="close">Cancelar</button>
        <button type="submit" class="btn-primary" :disabled="busy">{{ busy ? 'Guardando…' : 'Guardar' }}</button>
      </div>
    </form>
  </AppDialog>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import api from '@/services/api'
import AppDialog from '@/components/admin/AppDialog.vue'
import CatalogIcon from '@/components/admin/CatalogIcon.vue'
import { useVenueConfigStore } from '@/stores/venueConfig'
import { RULE_VALUES, fillRuleValues } from '@/utils/rules'

const props = defineProps({
  section: { type: Object, required: true },
  item: { type: Object, default: null }, // null when adding
  canDelete: { type: Boolean, default: false },
})
const emit = defineEmits(['close', 'saved', 'deleted'])

const venueConfig = useVenueConfigStore()
venueConfig.fetchConfig()

const isNumeric = (field) => ['number', 'money', 'percent'].includes(field.type)

const initial = Object.fromEntries(props.section.fields.map((field) => {
  const value = props.item?.[field.key] ?? field.default ?? ''
  return [field.key, isNumeric(field) && value !== '' ? Number(value) : value] // "250.00" -> 250
}))
const form = ref({ ...initial })
const inputs = {}
const errors = ref({})
const error = ref('')
const busy = ref(false)
const confirmingDelete = ref(false)

const url = computed(() => `/api/bookings/${props.section.endpoint}/${props.item ? `${props.item.id}/` : ''}`)
const title = computed(() => {
  if (props.item) return `Editar ${props.section.singular}`
  return `${props.section.feminine ? 'Nueva' : 'Nuevo'} ${props.section.singular}`
})
const visibleFields = computed(() => props.section.fields.filter(f => !f.when || f.when(form.value, props.item)))

// Keeps an icon chosen somewhere else (the Django admin, for example) as one more option
const iconOptions = (field) => [...new Set(['', ...field.options, initial[field.key]])]

const describedBy = (field) => [
  (field.help || field.type === 'rule') && `help-${field.key}`,
  errors.value[field.key] && `error-${field.key}`,
].filter(Boolean).join(' ') || undefined

function inputAttrs(field) {
  const { required, maxlength, placeholder, rows, min, max } = field
  if (!isNumeric(field)) {
    const type = field.type === 'date' ? 'date' : field.type === 'text' ? 'text' : undefined
    return { type, required, maxlength, placeholder, rows }
  }
  const whole = field.type === 'number'
  return { type: 'number', required, min, max, step: whole ? 1 : 0.01, inputmode: whole ? 'numeric' : 'decimal' }
}

async function insertValue(key, token) {
  const input = inputs[key]
  const { selectionStart: start, selectionEnd: end } = input
  form.value[key] = form.value[key].slice(0, start) + token + form.value[key].slice(end)
  await nextTick()
  input.focus()
  input.setSelectionRange(start + token.length, start + token.length)
}

function close() {
  const changed = JSON.stringify(form.value) !== JSON.stringify(initial)
  if (!changed || window.confirm('¿Descartar los cambios?')) emit('close')
}

function showErrors(err) {
  const data = err.response?.data
  errors.value = {}
  error.value = ''
  if (err.response?.status === 400 && data && !data.detail) {
    for (const field of props.section.fields) {
      if (data[field.key]) errors.value[field.key] = [data[field.key]].flat()[0]
    }
  }
  if (!Object.keys(errors.value).length) {
    error.value = data?.detail || 'No se pudo guardar. Revisa tu conexión e intenta de nuevo.'
  }
}

async function save() {
  busy.value = true
  const data = {}
  for (const field of visibleFields.value) {
    const value = form.value[field.key]
    data[field.key] = value === '' && (isNumeric(field) || field.type === 'date') ? null : value
  }
  try {
    const res = await (props.item ? api.patch(url.value, data) : api.post(url.value, data))
    emit('saved', res.data)
  } catch (err) {
    showErrors(err)
  } finally {
    busy.value = false
  }
}

async function remove() {
  busy.value = true
  try {
    await api.delete(url.value)
    emit('deleted', props.item)
  } catch (err) {
    confirmingDelete.value = false
    showErrors(err)
  } finally {
    busy.value = false
  }
}
</script>
