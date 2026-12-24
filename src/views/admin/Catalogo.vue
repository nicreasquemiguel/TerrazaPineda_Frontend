<template>
  <AdminPage title="Catálogo" subtitle="Lo que ofreces y lo que ven tus clientes en el sitio.">
    <template #actions>
      <button v-if="!loading && !message" type="button" class="btn-primary" @click="editing = { item: null }">
        <i class="fa-solid fa-plus" aria-hidden="true"></i> Agregar {{ section.singular }}
      </button>
    </template>

    <nav ref="tabs" class="overflow-x-auto -mx-4 border-b border-gray-200 md:mx-0" aria-label="Secciones del catálogo">
      <div class="flex gap-1 px-4 md:px-0">
        <router-link
          v-for="s in CATALOG_SECTIONS"
          :key="s.key"
          :to="`/catalogo/${s.key}`"
          class="flex items-center px-4 font-semibold whitespace-nowrap border-b-2 min-h-[48px]"
          :class="s.key === section.key ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-600 hover:text-gray-900'"
        >{{ s.label }}</router-link>
      </div>
    </nav>

    <p class="max-w-3xl text-gray-700">{{ section.intro }}</p>

    <p v-if="loading" class="py-10 text-center text-gray-600">Cargando…</p>
    <div v-else-if="message" class="p-6 text-center bg-white rounded-xl border border-gray-200" role="alert">
      <p class="mb-4 text-gray-800">{{ message }}</p>
      <button type="button" class="btn-secondary" @click="load">Reintentar</button>
    </div>
    <p v-else-if="!items.length" class="p-10 text-center text-gray-700 bg-white rounded-xl border border-gray-200">
      Todavía no hay nada aquí. Usa "Agregar {{ section.singular }}" para empezar.
    </p>

    <component :is="section.sortable ? 'ol' : 'ul'" v-else class="bg-white rounded-xl border border-gray-200 divide-y divide-gray-200">
      <li v-for="(item, i) in items" :key="item.id" class="flex flex-wrap gap-x-4 gap-y-2 items-center px-4 py-3 sm:flex-nowrap">
        <div v-if="section.sortable" class="flex shrink-0">
          <button type="button" class="order-button" :disabled="i === 0 || busy" :aria-label="`Subir ${section.name(item)}`" @click="move(i, -1)">
            <i class="fa-solid fa-chevron-up" aria-hidden="true"></i>
          </button>
          <button type="button" class="order-button" :disabled="i === items.length - 1 || busy" :aria-label="`Bajar ${section.name(item)}`" @click="move(i, 1)">
            <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
          </button>
        </div>
        <span v-if="item.icon" class="hidden justify-center w-8 shrink-0 sm:flex text-accent-600"><CatalogIcon :icon="item.icon" /></span>
        <div class="flex-1 min-w-0 basis-48">
          <div class="flex flex-wrap gap-2 items-center">
            <span class="font-semibold text-gray-900">{{ section.sortable ? `${i + 1}. ` : '' }}{{ section.name(item) }}</span>
            <span v-if="section.badge?.(item)" class="px-2 py-0.5 text-xs font-semibold rounded-full text-primary-800 bg-primary-100">{{ section.badge(item) }}</span>
            <span v-if="isHidden(item)" class="px-2 py-0.5 text-xs font-semibold text-gray-800 bg-gray-200 rounded-full">{{ section.hidden || 'Oculto' }}</span>
          </div>
          <p v-if="section.summary?.(item)" class="text-sm text-gray-600 truncate">{{ section.summary(item) }}</p>
        </div>
        <span v-if="section.value" class="text-lg font-bold text-gray-900 tabular-nums">{{ section.value(item) }}</span>
        <div class="flex gap-1 ml-auto">
          <button
            v-if="canHide(item)"
            type="button"
            class="px-3 font-semibold text-gray-700 rounded-lg min-h-[44px] hover:bg-gray-100"
            :disabled="busy"
            :aria-label="`${toggleLabel(item)} ${section.name(item)}`"
            @click="toggle(item)"
          >{{ toggleLabel(item) }}</button>
          <button type="button" class="px-3 font-semibold rounded-lg min-h-[44px] text-primary-700 hover:bg-primary-50" :aria-label="`Editar ${section.name(item)}`" @click="editing = { item }">Editar</button>
        </div>
      </li>
    </component>

    <CatalogForm
      v-if="editing"
      :section="section"
      :item="editing.item"
      :can-delete="!!editing.item && canHide(editing.item)"
      @close="editing = null"
      @saved="onSaved"
      @deleted="onDeleted"
    />
  </AdminPage>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import AdminPage from '@/components/admin/AdminPage.vue'
import CatalogForm from '@/components/admin/CatalogForm.vue'
import CatalogIcon from '@/components/admin/CatalogIcon.vue'
import { CATALOG_SECTIONS } from '@/components/admin/catalogSections'

const route = useRoute()
const toast = useToast()

const section = computed(() => CATALOG_SECTIONS.find(s => s.key === route.params.seccion) || CATALOG_SECTIONS[0])
const url = computed(() => `/api/bookings/${section.value.endpoint}/`)

const items = ref([])
const loading = ref(true)
const message = ref('')
const busy = ref(false)
const editing = ref(null)
const tabs = ref(null)

// Call load() for a new list and refresh() to update the one on screen
async function load() {
  loading.value = true
  items.value = []
  await refresh()
}

async function refresh() {
  const requested = section.value.key
  message.value = ''
  try {
    const { data } = await api.get(url.value, { params: { all: 1, limit: 500 } })
    if (requested === section.value.key) items.value = data.results ?? data
  } catch (err) {
    if (requested !== section.value.key) return
    message.value = err.response?.status === 404
      ? 'Esta sección funcionará cuando se actualice el servidor.'
      : 'No pudimos cargar la lista. Revisa tu conexión.'
  } finally {
    if (requested === section.value.key) loading.value = false
  }
}

watch(() => section.value.key, () => {
  editing.value = null
  load()
  // On phones the tabs don't all fit
  nextTick(() => tabs.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ inline: 'center', block: 'nearest' }))
}, { immediate: true })

const isHidden = (item) => item[section.value.active] === false
const toggleLabel = (item) => (isHidden(item) ? section.value.show || 'Mostrar' : section.value.hide || 'Ocultar')

// A server that doesn't send this field doesn't refuse dangerous deletions either
// (deleting a place would delete its bookings), so both options stay out.
const canHide = (item) => section.value.active in item && !section.value.locked?.(item)

function onSaved(saved) {
  const wasNew = !editing.value.item
  editing.value = null
  toast.success(wasNew ? `Se agregó "${section.value.name(saved)}".` : 'Cambios guardados.')
  refresh()
}

function onDeleted(item) {
  editing.value = null
  toast.success(`Se eliminó "${section.value.name(item)}".`)
  refresh()
}

async function toggle(item) {
  busy.value = true
  try {
    const { data } = await api.patch(`${url.value}${item.id}/`, { [section.value.active]: isHidden(item) })
    Object.assign(item, data)
  } catch (err) {
    toast.error(err.response?.data?.detail || 'No se pudo cambiar. Intenta de nuevo.')
  } finally {
    busy.value = false
  }
}

async function move(index, step) {
  const before = items.value
  const after = [...before]
  after.splice(index + step, 0, ...after.splice(index, 1))
  items.value = after
  busy.value = true
  try {
    await api.post(`${url.value}reorder/`, { ids: after.map(i => i.id) })
  } catch (err) {
    items.value = before
    toast.error(err.response?.data?.detail || 'No se pudo cambiar el orden. Intenta de nuevo.')
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.order-button {
  @apply flex justify-center items-center w-11 h-11 text-gray-700 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent;
}
</style>
