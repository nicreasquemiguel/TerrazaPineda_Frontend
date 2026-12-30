<template>
  <div class="min-h-screen bg-gray-50">
    <div class="px-4 py-8 mx-auto max-w-5xl sm:px-6 lg:px-8">

      <!-- Header centrado — solo móvil -->
      <div class="mb-6 text-center lg:hidden">
        <h1 class="mb-1 text-3xl font-extrabold text-brand">Solicitud</h1>
        <p class="mx-auto max-w-sm text-sm text-gray-600">
          Completa los pasos y te confirmaremos si la fecha está disponible.
        </p>
      </div>

      <!-- Mobile: stepper horizontal -->
      <div class="mb-6 lg:hidden">
        <ol class="flex justify-between items-center p-2 bg-white rounded-xl border border-gray-200 shadow-sm">
          <li v-for="(step, idx) in steps" :key="step" class="flex-1">
            <button
              type="button"
              class="flex flex-col items-center py-1 w-full rounded-lg disabled:cursor-not-allowed"
              :disabled="idx + 1 > furthestStep"
              :aria-current="currentStep === idx + 1 ? 'step' : undefined"
              @click="goToStep(idx + 1)"
            >
              <span class="flex justify-center items-center mb-1 w-8 h-8 text-sm font-bold rounded-full border-2 transition-colors" :class="stepCircleClass(idx + 1)">
                <svg v-if="currentStep > idx + 1" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                </svg>
                <span v-else>{{ idx + 1 }}</span>
              </span>
              <span class="text-xs font-semibold leading-tight text-center" :class="currentStep === idx + 1 ? 'text-primary-700' : 'text-gray-600'">{{ step }}</span>
            </button>
          </li>
        </ol>
      </div>

      <!-- Two-column grid: left=stepper, right=content -->
      <div class="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:gap-8 lg:items-start">

        <!-- ── Left: Header + Vertical stepper (desktop) ── -->
        <aside class="hidden lg:block lg:sticky lg:top-24">

          <!-- Header solo desktop -->
          <div class="flex gap-4 items-start mb-5">
            <TpMark class="h-16 text-black shrink-0" />
            <div>
              <h1 class="mb-1 text-3xl font-extrabold text-brand">Solicitud</h1>
              <p class="max-w-xs text-sm text-gray-600">
                Completa los pasos y te confirmaremos si la fecha está disponible.
              </p>
            </div>
          </div>
          <div class="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
            <ol class="flex flex-col gap-0.5">
              <li v-for="(step, idx) in steps" :key="step">
                <button
                  type="button"
                  class="flex gap-3 items-center px-3 py-2.5 w-full text-left rounded-lg transition-colors disabled:cursor-not-allowed"
                  :class="currentStep === idx + 1 ? 'bg-primary-50' : 'enabled:hover:bg-gray-50'"
                  :disabled="idx + 1 > furthestStep"
                  :aria-current="currentStep === idx + 1 ? 'step' : undefined"
                  @click="goToStep(idx + 1)"
                >
                  <span class="flex flex-shrink-0 justify-center items-center w-7 h-7 text-sm font-bold rounded-full border-2 transition-colors" :class="stepCircleClass(idx + 1)">
                    <svg v-if="currentStep > idx + 1" class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                    </svg>
                    <span v-else>{{ idx + 1 }}</span>
                  </span>
                  <span class="text-sm font-semibold" :class="currentStep === idx + 1 ? 'text-primary-700' : 'text-gray-600'">{{ step }}</span>
                </button>
              </li>
            </ol>
          </div>
        </aside>

        <!-- ── Right: Step content ── -->
        <div class="flex flex-col items-center w-full">

        <!-- Step Content -->
        <div class="flex flex-col gap-6 items-center mb-8 w-full max-w-xl">

          <!-- Step 1: Date -->
          <div v-if="currentStep === 1" class="flex flex-col gap-4 items-center w-full">
            <h2 class="mb-1 text-2xl font-extrabold text-center text-gray-900">Selecciona tu fecha</h2>
            <CalendarPicker v-model="date" :is-staff="!!authStore.user?.is_staff" />
            <div class="flex flex-col items-center mt-6 w-full">
              <template v-if="date">
                <SplitText
                  :key="splitTextKey"
                  :text="formatDate(date)"
                  split-type="words, chars"
                  :duration="0.7"
                  :delay="40"
                  :useScroll="false"
                  className="selected-date-text"
                />
                <div class="fecha-label">FECHA SELECCIONADA</div>
              </template>
              <p v-else class="text-gray-600">Elige un día disponible en el calendario.</p>
            </div>
          </div>

          <!-- Step 2: Package -->
          <div v-else-if="currentStep === 2" class="flex flex-col gap-4 items-center w-full">
            <h2 class="mb-1 text-2xl font-extrabold text-center text-gray-900">Elige un paquete</h2>
            <SliderPersonas v-model="selectedPackage" />
          </div>

          <!-- Step 3: Extras -->
          <div v-else-if="currentStep === 3" class="flex flex-col gap-4 items-center w-full">
            <h2 class="mb-1 text-2xl font-extrabold text-center text-gray-900">Servicios extra (opcional)</h2>
            <ExtrasSlider v-model="selectedExtras" />
          </div>

          <!-- Step 4: Description -->
          <div v-else-if="currentStep === 4" class="flex flex-col gap-4 items-center w-full">
            <h2 class="mb-1 text-2xl font-extrabold text-center text-gray-900">Descripción del evento</h2>
            <DescriptionInput v-model="description" :min-length="MIN_DESCRIPTION" />
          </div>

          <!-- Step 5: Summary -->
          <div v-else-if="currentStep === 5" class="flex flex-col gap-4 items-center w-full">
            <h2 class="mb-1 text-2xl font-extrabold text-center text-gray-900">Resumen y Enviar</h2>
            <div class="flex flex-col gap-4 p-4 w-full max-w-md bg-gray-50 rounded-xl shadow">
              <!-- Fecha -->
              <div class="relative">
                <div class="flex justify-between items-center mb-2 font-bold text-gray-700">
                  <span>Fecha seleccionada</span>
                  <button type="button" aria-label="Editar fecha" @click="goToStep(1)" class="px-2 -my-2 -mr-2 ml-2 text-sm font-semibold text-primary-700 underline min-h-[44px] underline-offset-4 hover:no-underline">Editar</button>
                </div>
                <div class="flex gap-2 items-center p-2 bg-white rounded-lg border">
                  <span class="text-xl"><Icon icon="mdi:calendar" /></span>
                  <div class="flex-1">
                    <div class="font-semibold">{{ date ? formatDate(date) : 'No seleccionada' }}</div>
                  </div>
                </div>
              </div>
              <!-- Package -->
              <div class="relative">
                <div class="flex justify-between items-center mb-2 font-bold text-gray-700">
                  <span>Paquete seleccionado</span>
                  <button type="button" aria-label="Editar paquete" @click="goToStep(2)" class="px-2 -my-2 -mr-2 ml-2 text-sm font-semibold text-primary-700 underline min-h-[44px] underline-offset-4 hover:no-underline">Editar</button>
                </div>
                <div class="flex gap-2 items-center p-2 bg-white rounded-lg border">
                  <span class="text-2xl">
                    <Icon v-if="selectedPackage?.icon" :icon="selectedPackage.icon" />
                    <Icon v-else icon="mdi:package-variant" />
                  </span>
                  <div class="flex-1">
                    <div class="font-semibold">{{ selectedPackage?.title || selectedPackage?.label || 'No seleccionado' }}</div>
                  </div>
                  <span class="text-base font-bold text-gray-700">{{ formatMoney(selectedPackage?.price) }}</span>
                </div>
              </div>
              <!-- Extras -->
              <div class="relative">
                <div class="flex justify-between items-center mb-2 font-bold text-gray-700">
                  <span>Servicios extra</span>
                  <div class="flex gap-2">
                    <button type="button" aria-label="Editar extras" @click="goToStep(3)" class="px-2 -my-2 -mr-2 text-sm font-semibold text-primary-700 underline min-h-[44px] underline-offset-4 hover:no-underline">Editar</button>
                    <button v-if="isStaff" @click="showCustomChargeModal = true" class="flex gap-1 items-center px-2 py-0.5 text-[11px] font-semibold text-orange-700 bg-orange-50 rounded-full border border-orange-200 shadow-sm hover:bg-orange-100 transition">
                      <i class="fa-solid fa-plus text-[9px]"></i>
                      Cargo
                    </button>
                  </div>
                </div>
                <div class="flex flex-col gap-1">
                  <div v-for="extra in selectedExtrasDetails" :key="extra.id" class="flex justify-between items-center px-3 py-1 text-sm bg-white rounded-lg border">
                    <span class="flex gap-2 items-center text-base font-semibold">
                      <span v-if="extra.icon"><Icon :icon="extra.icon" class="text-lg" /></span>
                      {{ extra.name || extra.title }}
                    </span>
                    <span class="text-base font-bold text-gray-700">{{ formatMoney(extra.price) }}</span>
                  </div>
                  <div v-for="(charge, i) in customCharges" :key="'cc-'+i" class="flex justify-between items-center px-3 py-1 text-sm bg-orange-50 rounded-lg border border-orange-200">
                    <span class="flex gap-2 items-center font-semibold text-orange-800">
                      <i class="fa-solid fa-circle-plus text-orange-400"></i>
                      {{ charge.description }}
                    </span>
                    <div class="flex gap-2 items-center">
                      <span class="font-bold text-gray-500">{{ formatMoney(charge.price) }}</span>
                      <button type="button" :aria-label="`Quitar ${charge.description}`" @click="removeLocalCharge(i)" class="-my-1 -mr-3 w-11 h-11 text-gray-600 hover:text-red-600"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
                    </div>
                  </div>
                  <div v-if="!selectedExtrasDetails.length && !customCharges.length" class="text-sm text-gray-600">Ninguno</div>
                </div>
              </div>
              <!-- Descripción -->
              <div>
                <div class="flex justify-between items-center mb-2 font-bold text-gray-700">
                  <span>Descripción del evento</span>
                  <button type="button" aria-label="Editar descripción" @click="goToStep(4)" class="px-2 -my-2 -mr-2 ml-2 text-sm font-semibold text-primary-700 underline min-h-[44px] underline-offset-4 hover:no-underline">Editar</button>
                </div>
                <div class="px-3 py-2 text-sm break-words whitespace-pre-line bg-white rounded-lg border">{{ description }}</div>
              </div>
              <!-- Checkboxes -->
              <div class="flex flex-col gap-2 mt-2">
                <label class="flex gap-3 items-center min-h-[44px] text-sm">
                  <input type="checkbox" v-model="isOver18" class="w-5 h-5 accent-primary-600" />
                  Soy mayor de 18 años
                </label>
                <label class="flex gap-3 items-center min-h-[44px] text-sm">
                  <input type="checkbox" v-model="acceptTerms" class="w-5 h-5 accent-primary-600" />
                  <span>Acepto los <button type="button" class="py-3 -my-3 font-semibold underline text-primary-600" @click.prevent="showTermsModal = true">términos y condiciones</button></span>
                </label>
              </div>
              <!-- Cupón de descuento -->
              <div class="flex flex-col gap-2">
                <div class="font-bold text-gray-700">Cupón de descuento</div>
                <div class="flex gap-2">
                  <div class="flex flex-1 gap-2 items-center px-3 min-w-0 text-sm bg-white rounded-lg border border-gray-400 focus-within:ring-2 focus-within:ring-primary-500">
                    <i class="fa-solid fa-ticket text-gray-300"></i>
                    <input v-model="couponCode" type="text" aria-label="Código de cupón" placeholder="CODIGO2026"
                      @input="clearCoupon"
                      class="flex-1 min-w-0 bg-transparent outline-none uppercase placeholder-gray-500 text-gray-900 min-h-[42px]" />
                  </div>
                  <button @click="validateCoupon" :disabled="!couponCode.trim() || validatingCoupon"
                    class="px-4 text-sm btn-primary">
                    <i v-if="validatingCoupon" class="fa-solid fa-spinner fa-spin"></i>
                    <span v-else>Verificar</span>
                  </button>
                </div>
                <div v-if="couponError" class="text-sm text-red-700 font-semibold" role="alert">
                  <i class="fa-solid fa-circle-xmark mr-1"></i>{{ couponError }}
                </div>
                <div v-if="couponPreview" class="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
                  <i class="fa-solid fa-circle-check text-green-500 text-sm flex-shrink-0"></i>
                  <div class="flex-1">
                    <div class="text-sm font-bold text-green-800">{{ couponPreview.label }}</div>
                    <div class="text-sm text-green-800">-{{ formatMoney(couponDiscount) }}</div>
                  </div>
                  <button @click="clearCoupon(); couponCode = ''" aria-label="Quitar cupón" class="-my-2 -mr-3 w-11 h-11 text-gray-600 hover:text-red-600">
                    <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                  </button>
                </div>
              </div>
              <!-- Resumen de costos -->
              <div>
                <div class="mb-2 font-bold text-gray-700">Resumen de costos</div>
                <div v-if="couponPreview" class="flex justify-between items-center text-sm text-green-700 mb-1">
                  <span class="font-semibold"><i class="fa-solid fa-ticket mr-1 text-xs"></i>{{ couponPreview.label }}</span>
                  <span class="font-bold">-{{ formatMoney(couponDiscount) }}</span>
                </div>
                <div class="flex items-center mt-2">
                  <span class="text-base font-bold">Total</span>
                  <span class="flex-1"></span>
                  <span class="text-base font-extrabold text-black">{{ formatMoney(totalCost) }}</span>
                </div>
              </div>
            </div>
            <!-- Nota -->
            <div class="p-3 mx-auto mt-4 w-full max-w-md text-sm text-yellow-900 bg-yellow-50 rounded border-l-4 border-yellow-400 md:p-4">
              <strong>Nota:</strong> Esta es solo una solicitud de reservación. La fecha y servicios seleccionados están sujetos a disponibilidad y aprobación. Serás notificado si tu solicitud es aceptada. Después de la aceptación, tendrás 3 días para realizar el pago de anticipo de ${{ minimumDeposit.toLocaleString() }} MXN y asegurar tu evento.
            </div>
            <button type="button" @click="onSubmitClick" :disabled="!isOver18 || !acceptTerms || isSending || validatingCoupon" class="mt-4 w-full text-lg btn-primary min-h-[52px]">
              {{ isSending ? 'Enviando...' : 'Mandar solicitud' }}
            </button>
            <p v-if="!isOver18 || !acceptTerms" class="text-sm text-gray-600">Marca las dos casillas para poder enviar tu solicitud.</p>
          </div>

        </div>

        <!-- Running total, from the package step until the summary shows it in full -->
        <div v-if="selectedPackage && currentStep > 1 && currentStep < 5" class="flex justify-between items-baseline px-4 py-3 mb-3 w-full max-w-xl rounded-xl border border-gray-200 bg-sand" aria-live="polite">
          <span class="text-gray-700">{{ totalLabel }}</span>
          <span class="text-2xl font-extrabold text-gray-900">{{ formatMoney(totalCost) }}</span>
        </div>

        <!-- Navigation Buttons -->
        <div class="flex flex-col-reverse gap-3 mt-2 w-full max-w-xl sm:flex-row">
          <button v-if="currentStep > 1" type="button" class="flex-1 text-lg btn-secondary min-h-[52px]" @click="prevStep">
            <span aria-hidden="true">&#8592;</span> Regresar
          </button>
          <button v-if="currentStep < 5" type="button" class="flex-1 text-lg btn-primary min-h-[52px]" :disabled="!canContinue" @click="nextStep">
            Continuar <span aria-hidden="true">&#8594;</span>
          </button>
        </div>

      </div>
      </div><!-- /grid -->
    </div><!-- /max-w-5xl container -->

    <!-- ── Terms Modal ── -->
    <div v-if="showTermsModal" role="dialog" aria-modal="true" aria-label="Términos y Reglamento" @keydown.esc="closeTermsModal" class="flex fixed inset-0 z-50 justify-center items-center bg-black/40" @click.self="closeTermsModal">
      <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 relative overflow-y-auto max-h-[90vh]" @click.stop>
        <div class="flex sticky top-0 z-10 justify-between items-center pb-2 mb-2 bg-white">
          <h2 class="flex-1 text-2xl font-bold text-center">Términos y Reglamento</h2>
          <button type="button" v-focus-on-open aria-label="Cerrar" @click="closeTermsModal" class="ml-2 w-11 h-11 text-2xl text-gray-600 hover:text-gray-900">&times;</button>
        </div>
        <div class="space-y-4">
          <div v-for="(rule, i) in rulesWithLinks" :key="i" class="flex gap-4 items-start p-4 text-gray-800 rounded-xl border border-gray-200 shadow bg-white/90">
            <Icon :icon="rule.icon" class="w-6 h-6 flex-shrink-0 mt-1 text-primary-600" />
            <span v-html="rule.text"></span>
          </div>
        </div>
        <div class="flex justify-end mt-6">
          <button type="button" @click="acceptTermsAndClose" class="btn-primary">Aceptar</button>
        </div>
      </div>
    </div>

    <!-- Modal Cargo Adicional (staff only) -->
    <div v-if="showCustomChargeModal"
      class="flex fixed inset-0 z-50 justify-center items-end sm:items-center bg-black/50 backdrop-blur-sm"
      @click.self="showCustomChargeModal = false; customChargeDescription = ''; customChargePrice = ''">
      <div class="w-full max-w-sm bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden">
        <!-- Header -->
        <div class="flex items-center gap-3 px-5 pt-5 pb-4 border-b border-gray-100">
          <div class="flex justify-center items-center w-10 h-10 bg-orange-100 rounded-2xl flex-shrink-0">
            <i class="fa-solid fa-receipt text-orange-500 text-base"></i>
          </div>
          <div class="flex-1">
            <div class="text-base font-bold text-gray-900">Cargo adicional</div>
            <div class="text-xs text-gray-400">Solo visible para staff</div>
          </div>
          <button @click="showCustomChargeModal = false; customChargeDescription = ''; customChargePrice = ''"
            class="flex justify-center items-center w-8 h-8 bg-gray-100 rounded-full text-gray-400 hover:bg-gray-200 transition">
            <i class="fa-solid fa-xmark text-sm"></i>
          </button>
        </div>
        <!-- Body -->
        <div class="flex flex-col gap-4 px-5 py-5">
          <div>
            <label class="mb-1.5 block text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Descripción</label>
            <div class="flex items-center gap-2 px-3 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus-within:border-orange-300 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
              <i class="fa-solid fa-tag text-gray-300 text-sm flex-shrink-0"></i>
              <input v-model="customChargeDescription" type="text" placeholder="Ej. Hora extra, decoración..."
                class="flex-1 text-sm bg-transparent outline-none text-gray-900 placeholder-gray-400" />
            </div>
          </div>
          <div>
            <label class="mb-1.5 block text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Monto</label>
            <div class="flex items-center gap-2 px-3 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus-within:border-orange-300 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
              <span class="text-sm font-bold text-gray-300">$</span>
              <input v-model="customChargePrice" type="number" inputmode="decimal" placeholder="0"
                class="flex-1 text-sm bg-transparent outline-none text-gray-900 placeholder-gray-400" />
              <span class="text-xs text-gray-300 font-medium">MXN</span>
            </div>
          </div>
          <!-- Live preview -->
          <div v-if="customChargeDescription || customChargePrice"
            class="flex items-center gap-3 px-3 py-2.5 bg-orange-50 border border-orange-100 rounded-xl">
            <i class="fa-solid fa-circle-plus text-orange-400 text-sm flex-shrink-0"></i>
            <div class="flex-1 text-sm font-semibold text-gray-800 truncate">{{ customChargeDescription || 'Descripción...' }}</div>
            <div class="text-sm font-bold text-orange-500">${{ customChargePrice ? parseFloat(customChargePrice).toLocaleString() : '0' }}</div>
          </div>
        </div>
        <!-- Footer -->
        <div class="px-5 pb-6">
          <button @click="addLocalCharge"
            :disabled="!customChargeDescription.trim() || !customChargePrice"
            class="w-full py-3 text-sm font-bold text-white bg-orange-500 rounded-2xl hover:bg-orange-600 disabled:opacity-40 transition-colors shadow-sm">
            Agregar cargo
          </button>
          <button @click="showCustomChargeModal = false; customChargeDescription = ''; customChargePrice = ''"
            class="mt-2.5 w-full py-1.5 text-xs font-semibold text-gray-400 hover:text-gray-600 transition-colors">
            Cancelar
          </button>
        </div>
      </div>
    </div>

    <!-- ── Auth Modal ── -->
    <div v-if="showAuthModal" role="dialog" aria-modal="true" aria-label="Inicia sesión o regístrate" @keydown.esc="showAuthModal = false" class="flex fixed inset-0 z-50 justify-center items-center bg-black/40">
      <div class="flex relative flex-col items-center p-6 w-full max-w-xs bg-white rounded-2xl shadow-2xl">
        <button type="button" v-focus-on-open aria-label="Cerrar" @click="showAuthModal = false" class="absolute top-1 right-1 w-11 h-11 text-2xl text-gray-600 hover:text-gray-900">&times;</button>
        <h2 class="mb-4 text-xl font-bold text-center">Inicia sesión o regístrate</h2>
        <p class="mb-6 text-sm text-center text-gray-600">Debes iniciar sesión o crear una cuenta para continuar con tu reservación.</p>
        <div class="flex flex-col gap-3 w-full">
          <button type="button" @click="goToAuth('login')" class="w-full btn-primary">Iniciar sesión</button>
          <button type="button" @click="goToAuth('register')" class="w-full btn-secondary">Registrarse</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import TpMark from '@/components/TpMark.vue'
import { ref, computed, onMounted, watch } from 'vue';
import CalendarPicker from '@/ReservarForm/CalendarPicker.vue'
import DescriptionInput from '@/ReservarForm/DescriptionInput.vue';
import SplitText from '@/components/SplitText.vue'
import SliderPersonas from '@/ReservarForm/SliderPersonas.vue'
import ExtrasSlider from '@/ReservarForm/ExtrasSlider.vue'
import 'v-calendar/style.css'
import { Icon } from '@iconify/vue';
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useVenueConfigStore, formatTimeWords } from '@/stores/venueConfig'
import api from '@/services/api'
import { createBooking, isDateTaken } from '@/services/bookings'
import { formatMoney } from '@/utils/money'
import { toDateString, toVenueDateTime } from '@/utils/dates'
import { useToast } from 'vue-toastification'

const venueConfigStore = useVenueConfigStore()
venueConfigStore.fetchConfig()
const minimumDeposit = computed(() => venueConfigStore.minimumDeposit)
const dateChangeNoticeDays = computed(() => venueConfigStore.dateChangeNoticeDays)

const date = ref(null);
const splitTextKey = ref(0);
const selectedPackage = ref(null);

// Watch date changes to update splitTextKey for SplitText animation
watch(date, () => {
  splitTextKey.value++;
})
const selectedExtras = ref([]);
const description = ref('');
const customCharges = ref([]);
const showCustomChargeModal = ref(false);
const customChargeDescription = ref('');
const customChargePrice = ref('');
const couponCode = ref('');
const couponPreview = ref(null);
const couponError = ref(null);
const validatingCoupon = ref(false);
const currentStep = ref(1);
const steps = [
  'Fecha',
  'Paquete',
  'Extras',
  'Detalles', // short: five names share the width of a phone
  'Resumen',
];

const MIN_DESCRIPTION = 20;

function isStepComplete(step) {
  if (step === 1) return !!date.value;
  if (step === 2) return selectedPackage.value?.id != null;
  if (step === 3) return true; // extras are optional
  if (step === 4) return (description.value || '').length >= MIN_DESCRIPTION;
  return false;
}
function stepCircleClass(step) {
  if (step === currentStep.value) return 'bg-primary-600 text-white border-primary-600';
  if (step < currentStep.value) return 'bg-primary-100 text-primary-700 border-primary-300';
  return 'bg-gray-100 text-gray-600 border-gray-300';
}

const canContinue = computed(() => isStepComplete(currentStep.value));

// Steps can be revisited freely, but not skipped: you can go as far as the
// first one that is still incomplete.
const furthestStep = computed(() => [1, 2, 3, 4].find(step => !isStepComplete(step)) ?? 5);

function nextStep() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (currentStep.value < 5) currentStep.value++;
}
function prevStep() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (currentStep.value > 1) currentStep.value--;
}
const extrasTotal = computed(() => {
  return selectedExtrasDetails.value.reduce((sum, extra) => sum + (Number(extra.price) || 0), 0);
});
const customChargesTotal = computed(() => {
  return customCharges.value.reduce((sum, c) => sum + (Number(c.price) || 0), 0);
});
const subtotalCost = computed(() => {
  const pkg = selectedPackage.value?.price ? Number(selectedPackage.value.price) : 0;
  return pkg + extrasTotal.value + customChargesTotal.value;
});
const couponDiscount = computed(() => {
  return couponPreview.value ? parseFloat(couponPreview.value.computed_discount) || 0 : 0;
});
const totalCost = computed(() => {
  return Math.max(0, subtotalCost.value - couponDiscount.value);
});

const totalLabel = computed(() => {
  const count = selectedExtrasDetails.value.length;
  if (!count) return 'Total';
  return `Total con ${count} ${count === 1 ? 'extra' : 'extras'}`;
});

const isStaff = computed(() => authStore.user?.is_staff)

function addLocalCharge() {
  if (!customChargeDescription.value.trim() || !customChargePrice.value) return;
  customCharges.value.push({ description: customChargeDescription.value.trim(), price: parseFloat(customChargePrice.value) });
  customChargeDescription.value = '';
  customChargePrice.value = '';
  showCustomChargeModal.value = false;
}
function removeLocalCharge(index) {
  customCharges.value.splice(index, 1);
}

// Each validation gets a number so a slow, outdated response can't overwrite a newer one
let couponRequest = 0;

function clearCoupon() {
  couponRequest++;
  validatingCoupon.value = false;
  couponPreview.value = null;
  couponError.value = null;
}

async function validateCoupon() {
  if (!couponCode.value.trim()) return;
  clearCoupon();
  const request = couponRequest;
  validatingCoupon.value = true;
  try {
    const res = await api.post('/api/bookings/bookings/validate_coupon_code/', {
      code: couponCode.value.trim(),
      subtotal: subtotalCost.value,
    });
    if (request === couponRequest) couponPreview.value = res.data;
  } catch (e) {
    if (request === couponRequest) couponError.value = e?.response?.data?.detail || 'Cupón no válido.';
  } finally {
    if (request === couponRequest) validatingCoupon.value = false;
  }
}

async function sendRequest() {
  if (isSending.value) return;
  if (furthestStep.value < 5) {
    toast.error(`Completa el paso "${steps[furthestStep.value - 1]}" para enviar tu solicitud.`);
    goToStep(furthestStep.value);
    return;
  }
  isSending.value = true;
  const eventDate = toVenueDateTime(toDateString(date.value));
  const data = {
    package_id: selectedPackage.value.id,
    extra_service_ids: selectedExtras.value,
    start_datetime: eventDate,
    end_datetime: eventDate,
    description: description.value,
  };
  try {
    const { id: bookingId } = await createBooking(data, selectedPackage.value.title);
    const notApplied = [];
    if (bookingId && customCharges.value.length > 0) {
      for (const charge of customCharges.value) {
        try {
          await api.post(`/api/bookings/bookings/${bookingId}/add_custom_charge/`, {
            description: charge.description,
            price: charge.price,
          });
        } catch {
          notApplied.push(`el cargo "${charge.description}"`);
        }
      }
    }
    if (bookingId && couponPreview.value) {
      try {
        await api.post(`/api/bookings/bookings/${bookingId}/apply_coupon/`, {
          code: couponCode.value.trim(),
        });
      } catch {
        notApplied.push(`el cupón "${couponCode.value.trim().toUpperCase()}"`);
      }
    }
    localStorage.removeItem('reserveCart')
    toast.success('¡Solicitud enviada con éxito!')
    if (notApplied.length) {
      toast.warning(`Tu solicitud se envió, pero no se pudo aplicar ${notApplied.join(' ni ')}. Contáctanos para corregirlo.`, { timeout: 12000 })
    }
    if (bookingId) {
      router.push(`/detalle-reserva/${bookingId}`)
    } else {
      router.push('/mis-reservas')
    }
  } catch (e) {
    const status = e.response?.status;
    const data = e.response?.data;
    if (isDateTaken(e)) {
      toast.error('Esta fecha ya está ocupada. Por favor elige otra fecha.');
    } else if (status === 400 && data?.start_datetime) {
      toast.error([data.start_datetime].flat()[0]);
    } else if (status === 409 && data?.detail?.includes('already exists')) {
      toast.error('La fecha o el evento ya está ocupado. Por favor elige otra fecha o paquete.');
    } else if (!e.response || status >= 500) {
      toast.error('No pudimos confirmar tu solicitud. Revisa tu conexión e intenta de nuevo.');
    } else {
      toast.error('Error al enviar la solicitud. Intenta de nuevo.');
    }
  } finally {
    isSending.value = false;
  }
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })
}

function goToStep(step) {
  if (step > furthestStep.value) return;
  currentStep.value = step;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const isOver18 = ref(false);
const acceptTerms = ref(false);
const showTermsModal = ref(false);
const isSending = ref(false);

const allExtras = ref([]);

const rules = computed(() => [
  { text: `Cambios de fecha se tendrán que hacer con al menos ${dateChangeNoticeDays.value} días de anticipación, cancelaciones se pierde el apartado, SIN EXCEPCIÓN.`, icon: 'mdi:calendar-alert' },
  { text: `Se aparta fecha únicamente con su apartado $${minimumDeposit.value.toLocaleString()}, tiene que quedar liquidado a más tardar en la entrega del lugar. Al dar el apartado se acepta este reglamento como obligaciones de quién contrata.`, icon: 'mdi:calendar-alert' },
  { text: 'Se debe entregar una identificación vigente y domicilio para que se les entregue el lugar, quien se vaya a hacer responsable.', icon: 'mdi:card-account-details-outline' },
  { text: `Nuestro horario incluidos en los paquetes son de ${formatTimeWords(venueConfigStore.openTime)} hasta ${formatTimeWords(venueConfigStore.closeTime)}. Horas extras son adicionales, pregunta sin compromiso.`, icon: 'mdi:clock-time-four-outline' },
  { text: 'Cualquier mal uso de las instalaciones y mobiliario, y actos de violencia son causa para la suspensión del evento.', icon: 'mdi:alert-octagon-outline' },
  { text: 'Si el lugar está sobre el número de personas acordadas es causa para la suspensión del evento.', icon: 'mdi:account-group-outline' },
  { text: 'Queda estrictamente prohibido ingresar automóviles o motos, a las áreas verdes.', icon: 'mdi:car-off' },
  { text: 'Se deberá entregar la terraza limpia, se tiene que recoger la basura y los objetos ajenos a la terraza. (Al menos de que hayan pagado el servicio de limpieza).', icon: 'mdi:trash-can-outline' },
  { text: 'En caso de daños o extravíos del mobiliario de la terraza, quien quedó responsable debe recuperarlo o pagar el costo correspondiente.', icon: 'mdi:hammer-wrench' },
  { text: 'Está totalmente prohibido el uso de confetis, brillantina o cosas parecidas (si se encuentran residuos se cobrarán $300 de servicio de limpieza adicionales)', icon: 'mdi:emoticon-confused-outline' },
  { text: 'La música en vivo como norteños, bandas etc, están bienvenidas de nuevo!', icon: 'mdi:music-circle-outline' },
  { text: 'La música está permitida sin problema, sin embargo, tenemos un limitante de 65 decibeles por el Municipio, cualquier falta/descumplimiento la multa será otorgada a el responsable. Más info en este link https://www.zapopan.gob.mx/aprueba-zapopan-armonizacion-de-la-normatividad-municipal-a-la-ley-antirruido/', icon: 'mdi:volume-high' },
  { text: 'Al incumplir este reglamento, se podrá retener la credencial hasta que se resuelva el hecho.', icon: 'mdi:alert-circle-outline' }
]);

function linkify(text) {
  const antiRuidoUrl = 'https://www.zapopan.gob.mx/aprueba-zapopan-armonizacion-de-la-normatividad-municipal-a-la-ley-antirruido/';
  if (text.includes(antiRuidoUrl)) {
    return text.replace(antiRuidoUrl, `<br><a href='${antiRuidoUrl}' target='_blank' rel='noopener' class='underline text-primary-600 hover:text-primary-800'>Ver normativa antirruido del Ayuntamiento de Zapopan</a>`);
  }
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.replace(urlRegex, url => `<a href="${url}" target="_blank" rel="noopener" class="underline text-primary-600 hover:text-primary-800">${url}</a>`)
}

const rulesWithLinks = computed(() => rules.value.map(rule => ({
  ...rule,
  text: linkify(rule.text)
})));

onMounted(async () => {
  try {
    const res = await api.get('/api/bookings/extras/?limit=100');
    allExtras.value = Array.isArray(res.data) ? res.data : (res.data.results || []);
  } catch (e) {
    allExtras.value = [];
  }
});

const selectedExtrasDetails = computed(() => {
  return allExtras.value.filter(e => selectedExtras.value.includes(e.id));
});

// The discount depends on the subtotal, so recalculate it when the order changes
watch(subtotalCost, () => {
  if (couponPreview.value || validatingCoupon.value) validateCoupon();
});

function closeTermsModal() {
  showTermsModal.value = false;
}

function acceptTermsAndClose() {
  showTermsModal.value = false;
  acceptTerms.value = true;
}

const router = useRouter()
const vFocusOnOpen = { mounted: (el) => el.focus() }
const authStore = useAuthStore()
const showAuthModal = ref(false)
const toast = useToast()

// Persist to localStorage
watch([date, selectedPackage, selectedExtras, description, currentStep], () => {
  const data = {
    date: date.value,
    selectedPackage: selectedPackage.value,
    selectedExtras: selectedExtras.value,
    description: description.value,
    currentStep: currentStep.value
  }
  localStorage.setItem('reserveCart', JSON.stringify(data))
})

// Restore from localStorage on mount
onMounted(() => {
  const saved = localStorage.getItem('reserveCart')
  if (saved) {
    try {
      const data = JSON.parse(saved)
      // A saved date may be in the past by now
      if (data.date && new Date(data.date) >= new Date().setHours(0, 0, 0, 0)) date.value = data.date
      if (data.selectedPackage) selectedPackage.value = data.selectedPackage
      if (data.selectedExtras) selectedExtras.value = data.selectedExtras
      if (data.description) description.value = data.description
      if (data.currentStep) currentStep.value = Math.min(data.currentStep, furthestStep.value)
    } catch {}
  }
  if (date.value) dropSavedDateIfOccupied()
})

// Someone may have booked the saved date since the last visit
async function dropSavedDateIfOccupied() {
  const savedDay = toDateString(date.value)
  try {
    const { data } = await api.get('/api/bookings/booked-dates/')
    const occupied = data.some(item => item.date === savedDay)
    // Ignore the answer if the user picked another date in the meantime
    if (!occupied || !date.value || toDateString(date.value) !== savedDay) return
    date.value = null
    currentStep.value = 1
    toast.warning('La fecha que habías elegido ya está ocupada. Por favor elige otra.')
  } catch {
    // The backend checks availability again when the request is sent
  }
}

function goToAuth(type) {
  localStorage.setItem('reserveCart', JSON.stringify({
    date: date.value,
    selectedPackage: selectedPackage.value,
    selectedExtras: selectedExtras.value,
    description: description.value,
    currentStep: currentStep.value
  }))
  router.push({ path: `/${type}`, query: { next: '/reservar' } })
}

function onSubmitClick() {
  if (!authStore.isAuthenticated) {
    showAuthModal.value = true;
    return;
  }
  sendRequest();
}
</script>

<style scoped>
.selected-date-text {
  font-size: 2.2rem;
  font-weight: 800;
  color: #0e7490;
  line-height: 1.1;
  margin-bottom: 0.2em;
  text-align: center;
}
.fecha-label {
  font-size: 1rem;
  color: #4b5563;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-align: center;
}
</style>
