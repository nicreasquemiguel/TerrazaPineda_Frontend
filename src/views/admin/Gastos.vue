<template>
  <AdminPage title="Gastos" subtitle="En qué se va el dinero y cuánto te queda.">
    <template #actions>
      <button type="button" class="btn-primary" @click="form = {}"><i class="fa-solid fa-plus" aria-hidden="true"></i> Agregar gasto</button>
    </template>

    <p v-if="!summary && !error" class="py-16 text-center text-gray-600">Cargando gastos…</p>
    <div v-else-if="error" class="p-6 text-center bg-white rounded-xl border border-gray-200" role="alert">
      <p class="mb-4 text-gray-800">{{ error }}</p>
      <button type="button" class="btn-secondary" @click="load()">Reintentar</button>
    </div>

    <template v-else>
      <div v-if="venues.length > 1" class="flex flex-wrap gap-2" role="group" aria-label="Lugar">
        <button
          v-for="v in venues"
          :key="v.id"
          type="button"
          class="px-4 text-sm font-semibold rounded-full border min-h-[44px]"
          :class="venue === v.id ? 'text-white bg-primary-600 border-primary-600' : 'text-gray-700 bg-white border-gray-300 hover:border-primary-600'"
          :aria-pressed="venue === v.id"
          @click="venue = v.id"
        >{{ v.name }}</button>
      </div>
      <div class="flex flex-wrap gap-3 justify-between items-center">
        <p class="text-gray-700" aria-live="polite">Del {{ longDay(summary.start) }} al {{ longDay(summary.end) }}</p>
        <PeriodPicker v-model="period" />
      </div>

      <div class="space-y-6" :class="loading ? 'opacity-50' : ''">
        <!-- A place that isn't open yet only has costs -->
        <section v-if="building" class="grid gap-3 sm:grid-cols-2" aria-label="Resumen">
          <StatTile label="Gastos" :value="formatMoney(summary.spent)">{{ formatMoney(summary.spent_previous) }} en el periodo anterior</StatTile>
          <StatTile label="Total invertido" :value="formatMoney(summary.spent_all_time)">Todo lo gastado hasta hoy en este lugar</StatTile>
        </section>
        <section v-else class="grid grid-cols-2 gap-3 lg:grid-cols-3" aria-label="Resumen">
          <StatTile label="Cobrado" :value="formatMoney(summary.collected)" to="/metricas">Pagos recibidos</StatTile>
          <StatTile label="Gastos" :value="formatMoney(summary.spent)">{{ formatMoney(summary.spent_previous) }} en el periodo anterior</StatTile>
          <StatTile label="Te queda" :value="formatMoney(summary.profit)" class="col-span-2 lg:col-span-1">
            <span v-if="summary.profit < 0" class="font-semibold text-red-700">Gastaste más de lo que cobraste</span>
            <template v-else>Lo cobrado menos los gastos</template>
          </StatTile>
        </section>

        <div class="grid gap-6 items-start lg:grid-cols-5">
          <section class="p-4 min-w-0 bg-white rounded-xl border border-gray-200 sm:p-5 lg:col-span-3">
            <div class="flex flex-wrap gap-3 justify-between items-center mb-2">
              <h2 class="text-lg font-bold text-gray-900">Lista de gastos</h2>
              <select v-model="category" aria-label="Filtrar por categoría" class="pl-3 pr-8 bg-white rounded-lg border border-gray-400 min-h-[44px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                <option value="">Todas las categorías</option>
                <option v-for="(label, key) in EXPENSE_CATEGORIES" :key="key" :value="key">{{ label }}</option>
              </select>
            </div>
            <p v-if="!expenses.length" class="py-8 text-gray-700">{{ category ? 'No hay gastos de esta categoría en este periodo.' : 'No hay gastos en este periodo.' }}</p>
            <template v-else>
              <ExpenseList :expenses="expenses" show-event @edit="form = $event" />
              <button v-if="expenses.length < count" type="button" class="mt-3 btn-secondary" :disabled="loading" @click="load(expenses.length)">Ver más</button>
            </template>
          </section>

          <div class="space-y-6 min-w-0 lg:col-span-2">
            <section v-if="summary.monthly?.length" class="p-4 bg-white rounded-xl border border-gray-200 sm:p-5">
              <h2 class="text-lg font-bold text-gray-900">Se repiten cada mes</h2>
              <p class="mb-1 text-sm text-gray-600">Suman {{ formatMoney(monthlyTotal) }} al mes</p>
              <ExpenseList :expenses="summary.monthly" show-next @edit="form = $event" />
            </section>
            <section class="p-4 bg-white rounded-xl border border-gray-200 sm:p-5">
              <h2 class="mb-4 text-lg font-bold text-gray-900">Por categoría</h2>
              <RankedBars :rows="categoryRows" empty="No hay gastos en este periodo." />
            </section>
            <section class="p-4 bg-white rounded-xl border border-gray-200 sm:p-5">
              <h2 class="text-lg font-bold text-gray-900">Mes por mes</h2>
              <p class="mb-3 text-sm text-gray-600">Los últimos 12 meses</p>
              <p v-if="!months.length" class="py-4 text-gray-600">{{ building ? 'Todavía no hay gastos.' : 'Todavía no hay pagos ni gastos.' }}</p>
              <table v-else class="w-full text-sm">
                <thead><tr class="text-gray-600"><th scope="col" class="py-1 font-medium text-left">Mes</th><th v-if="!building" scope="col" class="py-1 font-medium text-right">Cobrado</th><th scope="col" class="py-1 font-medium text-right">Gastos</th><th v-if="!building" scope="col" class="py-1 font-medium text-right">Te queda</th></tr></thead>
                <tbody>
                  <tr v-for="m in months" :key="m.month" class="border-t border-gray-200 tabular-nums">
                    <th scope="row" class="py-2 font-normal text-left text-gray-900 first-letter:uppercase">{{ shortMonth(m.month) }}</th>
                    <td v-if="!building" class="py-2 text-right text-gray-900">{{ formatMoney(m.collected) }}</td>
                    <td class="py-2 text-right text-gray-900">{{ formatMoney(m.spent) }}</td>
                    <td v-if="!building" class="py-2 font-semibold text-right" :class="m.collected < m.spent ? 'text-red-700' : 'text-gray-900'">{{ formatMoney(m.collected - m.spent) }}</td>
                  </tr>
                </tbody>
              </table>
            </section>
          </div>
        </div>
      </div>
    </template>

    <ExpenseForm v-if="form" :expense="form.id ? form : null" :venues="venues" :venue="venue" @close="form = null" @saved="onSaved" @deleted="onDeleted" />
  </AdminPage>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import AdminPage from '@/components/admin/AdminPage.vue'
import ExpenseForm from '@/components/admin/ExpenseForm.vue'
import ExpenseList from '@/components/admin/ExpenseList.vue'
import PeriodPicker from '@/components/admin/PeriodPicker.vue'
import RankedBars from '@/components/admin/RankedBars.vue'
import StatTile from '@/components/admin/StatTile.vue'
import { parseDay } from '@/utils/dates'
import { EXPENSE_CATEGORIES, MAIN_VENUE } from '@/utils/expenses'
import { formatMoney } from '@/utils/money'
import { plural } from '@/utils/text'

const toast = useToast()
const summary = ref(null)
const expenses = ref([])
const count = ref(0)
const venue = ref(MAIN_VENUE)
const building = ref(false) // the place on screen isn't open yet
const period = ref('month')
const category = ref('')
const loading = ref(false)
const error = ref('')
const form = ref(null) // the expense being edited, {} for a new one

let latest = 0
async function load(offset = 0) {
  const request = ++latest
  loading.value = true
  error.value = ''
  try {
    const where = { period: period.value, venue: venue.value }
    const [totals, list] = await Promise.all([
      api.get('/api/dashboard/expenses/summary/', { params: where }),
      api.get('/api/dashboard/expenses/', { params: { ...where, category: category.value || undefined, offset } }),
    ])
    if (request !== latest) return // an older answer that arrived late
    summary.value = totals.data
    building.value = !!venues.value.find(v => v.id === where.venue)?.coming_soon
    expenses.value = offset ? [...expenses.value, ...list.data.results] : list.data.results
    count.value = list.data.count
  } catch (err) {
    if (request !== latest) return
    error.value = err.response?.status === 404
      ? 'Los gastos funcionarán cuando se actualice el servidor.'
      : 'No pudimos cargar los gastos. Revisa tu conexión.'
  } finally {
    if (request === latest) loading.value = false
  }
}
load()
watch([venue, period, category], () => load())

function onSaved({ date, repeats, venue: savedIn }) {
  form.value = null
  const elsewhere = savedIn !== venue.value && venues.value.find(v => v.id === savedIn)
  if (elsewhere) toast.success(`Gasto guardado en ${elsewhere.name}.`)
  else if (summary.value && !repeats && (date < summary.value.start || date > summary.value.end)) toast.success('Gasto guardado. Es de otras fechas, por eso no aparece en esta lista.')
  else toast.success('Gasto guardado.')
  load()
}

function onDeleted() {
  form.value = null
  toast.success('Gasto eliminado.')
  load()
}

const venues = computed(() => summary.value?.venues || []) // the server may not have places yet
const longDay = (day) => parseDay(day).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
const shortMonth = (month) => parseDay(`${month}-01`).toLocaleDateString('es-MX', { month: 'short', year: 'numeric' })
const categoryRows = computed(() => summary.value.by_category.map(c => ({
  label: EXPENSE_CATEGORIES[c.category], note: plural(c.count, 'gasto', 'gastos'), amount: c.amount,
})))
const monthlyTotal = computed(() => summary.value.monthly.reduce((sum, e) => sum + Number(e.amount), 0))
const months = computed(() => summary.value.by_month.filter(m => m.collected || m.spent).reverse())
</script>
