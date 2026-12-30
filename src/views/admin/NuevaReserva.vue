<template>
  <div class="min-h-screen bg-gray-50 pt-14 md:pt-0">
    <AdminSidebar />
    <div class="md:ml-64 pb-24">

      <!-- Sticky header -->
      <div class="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
        <div class="flex items-center gap-3 px-4 py-3">
          <button @click="handleBack" :aria-label="currentStep ? 'Paso anterior' : 'Volver a Reservas'"
            class="flex items-center justify-center -ml-2 w-11 h-11 rounded-xl hover:bg-gray-100 transition-colors text-gray-700 flex-shrink-0">
            <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
          </button>
          <div class="flex-1 min-w-0">
            <h1 class="text-base font-bold text-gray-900">Nueva reserva</h1>
            <div class="text-xs text-gray-600">{{ STEPS[currentStep] }} — {{ currentStep + 1 }} de {{ STEPS.length }}</div>
          </div>
        </div>
        <div class="w-full h-0.5 bg-gray-100">
          <div class="h-0.5 bg-primary-600 transition-all duration-300"
            :style="{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }"></div>
        </div>
      </div>

      <!-- Step content -->
      <div class="px-4 py-6 max-w-lg mx-auto">

        <!-- ── Step 0: Cliente ── -->
        <div v-if="currentStep === 0">
          <h2 class="text-xl font-bold text-gray-900 mb-1">¿Para quién es la reserva?</h2>
          <p class="text-sm text-gray-600 mb-5">Busca un cliente registrado o ingresa los datos de uno nuevo.</p>

          <ToggleGroup v-model="clientMode" label="Tipo de cliente" :options="CLIENT_MODES" class="mb-5" />

          <template v-if="clientMode === 'registered'">
            <div class="relative mb-3">
              <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none"></i>
              <input v-model="userSearchQuery" type="search" aria-label="Buscar cliente" @input="onUserSearch" v-focus-desktop
                class="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400 transition-all"
                placeholder="Nombre, correo o teléfono"
                style="font-size: 16px;" />
            </div>
            <div v-if="userSearchLoading" class="py-8 text-center text-sm text-gray-600">
              <i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i> Buscando...
            </div>
            <div v-else-if="userSearchResults.length > 0" class="space-y-2">
              <button v-for="u in userSearchResults" :key="u.id" @click="selectUser(u)"
                :class="['w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-left',
                  selectedUser?.id === u.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-100 bg-white hover:border-primary-200']">
                <div class="flex-shrink-0 w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm uppercase">
                  {{ (u.first_name?.[0] || '') + (u.last_name?.[0] || '') || '?' }}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="font-semibold text-sm text-gray-900">{{ u.first_name }} {{ u.last_name }}</div>
                  <div class="text-xs text-gray-600 truncate">{{ u.email }}</div>
                  <div v-if="u.phone" class="text-xs text-gray-600">{{ u.phone }}</div>
                </div>
                <i v-if="selectedUser?.id === u.id" class="fa-solid fa-circle-check text-primary-500 flex-shrink-0"></i>
              </button>
            </div>
            <div v-else-if="userSearchQuery.length >= 2 && !userSearchLoading" class="py-8 text-center">
              <div class="text-gray-600 text-sm mb-2">Sin resultados para "{{ userSearchQuery }}"</div>
              <button @click="clientMode = 'guest'" class="text-sm font-semibold text-primary-700 underline min-h-[44px] underline-offset-4 hover:no-underline">
                + Crear nuevo cliente
              </button>
            </div>
            <div v-if="selectedUser" class="mt-4 flex items-center gap-3 px-4 py-3 rounded-xl bg-green-50 border border-green-200">
              <i class="fa-solid fa-circle-check text-green-500 flex-shrink-0"></i>
              <div class="flex-1 text-sm font-semibold text-green-800">{{ selectedUser.first_name }} {{ selectedUser.last_name }}</div>
              <button @click="selectedUser = null; userSearchQuery = ''; userSearchResults = []"
                class="px-2 -mr-2 text-sm font-semibold text-gray-700 underline min-h-[44px] underline-offset-4 hover:no-underline">Cambiar</button>
            </div>
          </template>

          <template v-else>
            <div class="space-y-3">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label for="cliente-first_name" class="text-sm font-semibold text-gray-700 mb-1.5 block">Nombre *</label>
                  <input id="cliente-first_name" v-model="guestForm.first_name"
                    class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
                    placeholder="María" style="font-size: 16px;" />
                </div>
                <div>
                  <label for="cliente-last_name" class="text-sm font-semibold text-gray-700 mb-1.5 block">Apellido *</label>
                  <input id="cliente-last_name" v-model="guestForm.last_name"
                    class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
                    placeholder="García" style="font-size: 16px;" />
                </div>
              </div>
              <div>
                <label for="cliente-phone" class="text-sm font-semibold text-gray-700 mb-1.5 block">Teléfono *</label>
                <input id="cliente-phone" v-model="guestForm.phone" type="tel"
                  class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
                  placeholder="55 1234 5678" style="font-size: 16px;" />
              </div>
              <div>
                <label for="cliente-email" class="text-sm font-semibold text-gray-700 mb-1.5 block">
                  Correo <span class="font-normal text-gray-600">(opcional)</span>
                </label>
                <input id="cliente-email" v-model="guestForm.email" type="email"
                  class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
                  placeholder="maria@correo.com" style="font-size: 16px;" />
              </div>
              <p class="text-xs text-gray-600 pt-1">
                <i class="fa-solid fa-info-circle mr-1"></i>
                No necesita cuenta. Después puedes enviarle un enlace para que vea la reserva en la suya.
              </p>
            </div>
          </template>
        </div>

        <!-- ── Step 1: Fecha ── -->
        <div v-if="currentStep === 1">
          <h2 class="text-xl font-bold text-gray-900 mb-1">¿Cuándo es el evento?</h2>
          <p class="text-sm text-gray-600 mb-5">Selecciona una fecha disponible.</p>
          <CalendarPicker v-model="selectedDate" :isStaff="false" />
          <div v-if="selectedDate" class="mt-4 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-primary-50 border border-primary-200">
            <i class="fa-solid fa-calendar-check text-primary-500 flex-shrink-0"></i>
            <span class="block text-sm font-semibold text-primary-800 first-letter:uppercase">{{ formatDate(selectedDate) }}</span>
          </div>
        </div>

        <!-- ── Step 2: Paquete ── -->
        <div v-if="currentStep === 2">
          <h2 class="text-xl font-bold text-gray-900 mb-1">Selecciona un paquete</h2>
          <p class="text-sm text-gray-600 mb-5">Elige el paquete que mejor se adapte al evento.</p>
          <div v-if="packagesLoading" class="py-10 text-center text-sm text-gray-600">
            <i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i> Cargando...
          </div>
          <div v-else class="space-y-3">
            <button v-for="pkg in packages" :key="pkg.id" @click="selectedPackage = pkg" :aria-pressed="selectedPackage?.id === pkg.id"
              :class="['w-full flex items-center gap-4 px-4 py-4 rounded-xl border-2 transition-all text-left',
                selectedPackage?.id === pkg.id
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-100 bg-white hover:border-primary-200']">
              <div class="flex-shrink-0 w-11 h-11 rounded-xl bg-primary-100 flex items-center justify-center">
                <CatalogIcon :icon="pkg.icon || 'fa-solid fa-users'" class="text-primary-600" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="font-bold text-sm text-gray-900">{{ pkg.title }}</div>
                <div class="text-xs text-gray-600 mt-0.5">Hasta {{ pkg.n_people }} personas</div>
              </div>
              <div class="text-right flex-shrink-0">
                <div class="font-bold text-gray-900">${{ Math.round(pkg.price).toLocaleString('es-MX') }}</div>
                <i v-if="selectedPackage?.id === pkg.id" class="fa-solid fa-circle-check text-primary-500 mt-0.5 block"></i>
              </div>
            </button>
          </div>
        </div>

        <!-- ── Step 3: Extras ── -->
        <div v-if="currentStep === 3">
          <h2 class="text-xl font-bold text-gray-900 mb-1">Servicios adicionales</h2>
          <p class="text-sm text-gray-600 mb-5">Opcionales — puedes omitir este paso.</p>
          <div v-if="extrasLoading" class="py-10 text-center text-sm text-gray-600">
            <i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i> Cargando...
          </div>
          <div v-else-if="extras.length === 0" class="py-10 text-center text-sm text-gray-600">
            No hay servicios adicionales disponibles.
          </div>
          <div v-else class="space-y-2">
            <button v-for="extra in extras" :key="extra.id" @click="toggleExtra(extra)" :aria-pressed="isExtraSelected(extra.id)"
              :class="['w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-left',
                isExtraSelected(extra.id)
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-100 bg-white hover:border-gray-200']">
              <CatalogIcon :icon="extra.icon || 'fa-solid fa-star'" class="text-gray-500 shrink-0" />
              <div class="flex-1 text-sm font-semibold text-gray-800">{{ extra.name }}</div>
              <div class="text-sm font-medium text-gray-500 flex-shrink-0">${{ Number(extra.price).toLocaleString('es-MX') }}</div>
              <i v-if="isExtraSelected(extra.id)" class="fa-solid fa-circle-check text-primary-500 flex-shrink-0"></i>
            </button>
          </div>
        </div>

        <!-- ── Step 4: Cargos y Descuentos ── -->
        <div v-if="currentStep === 4">
          <h2 class="text-xl font-bold text-gray-900 mb-1">Cargos y descuentos</h2>
          <p class="text-sm text-gray-600 mb-5">Opcionales — agrega cargos extra, cupones o descuentos manuales.</p>

          <!-- Custom charges -->
          <div class="mb-5">
            <div class="flex items-center gap-2 mb-3">
              <i class="fa-solid fa-circle-plus text-orange-400 text-xs w-3.5 text-center"></i>
              <span class="text-xs font-bold text-gray-500 uppercase tracking-wide">Cargos adicionales</span>
            </div>
            <!-- Existing charges list -->
            <div v-if="customCharges.length > 0" class="space-y-2 mb-3">
              <div v-for="(charge, idx) in customCharges" :key="idx"
                class="flex items-center gap-3 px-3 py-2.5 bg-orange-50 border border-orange-200 rounded-xl">
                <div class="flex-1 min-w-0">
                  <div class="text-sm font-semibold text-gray-800">{{ charge.description }}</div>
                  <div class="text-sm text-orange-800">+${{ Number(charge.price).toLocaleString('es-MX') }}</div>
                </div>
                <button @click="customCharges.splice(idx, 1)" :aria-label="`Quitar ${charge.description}`"
                  class="flex-shrink-0 -my-1 -mr-1.5 w-11 h-11 flex items-center justify-center rounded-lg hover:bg-red-100 text-gray-600 hover:text-red-600 transition-colors">
                  <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </div>
            </div>
            <!-- Add charge form -->
            <div class="flex gap-2">
              <input v-model="newCharge.description" aria-label="Descripción del cargo"
                class="flex-1 min-w-0 min-h-[44px] px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
                placeholder="Descripción" style="font-size: 16px;" />
              <input v-model.number="newCharge.price" type="number" inputmode="decimal" aria-label="Monto del cargo" min="1"
                class="w-24 min-h-[44px] px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
                placeholder="$0" style="font-size: 16px;" />
              <button @click="addCharge" aria-label="Agregar cargo" :disabled="!newCharge.description.trim() || !(newCharge.price > 0)"
                class="flex-shrink-0 flex items-center justify-center w-11 h-11 rounded-xl bg-orange-700 text-white hover:bg-orange-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <i class="fa-solid fa-plus" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <!-- Coupon -->
          <div class="mb-5">
            <div class="flex items-center gap-2 mb-3">
              <i class="fa-solid fa-tag text-green-400 text-xs w-3.5 text-center"></i>
              <span class="text-xs font-bold text-gray-500 uppercase tracking-wide">Cupón de descuento</span>
            </div>
            <div v-if="couponPreview" class="flex items-center gap-3 px-3 py-2.5 bg-green-50 border border-green-200 rounded-xl mb-2">
              <i class="fa-solid fa-circle-check text-green-500 flex-shrink-0 text-sm"></i>
              <div class="flex-1 min-w-0">
                <div class="text-sm font-semibold text-gray-800">{{ couponPreview.label || couponCode }}</div>
                <div class="text-sm text-green-800">-${{ Math.round(Number(couponPreview.computed_discount)).toLocaleString('es-MX') }}</div>
              </div>
              <button @click="removeCoupon" aria-label="Quitar cupón"
                class="flex-shrink-0 -my-1 -mr-1.5 w-11 h-11 flex items-center justify-center rounded-lg hover:bg-red-100 text-gray-600 hover:text-red-600 transition-colors">
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </div>
            <div v-else class="flex gap-2">
              <input v-model="couponInput" aria-label="Código de cupón" @keydown.enter="validateCoupon"
                class="flex-1 min-w-0 min-h-[44px] px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400 uppercase"
                placeholder="Código de cupón" style="font-size: 16px;" />
              <button @click="validateCoupon" :disabled="!couponInput.trim() || couponValidating"
                class="flex-shrink-0 px-4 min-h-[44px] rounded-xl bg-green-700 text-white text-sm font-semibold hover:bg-green-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <i v-if="couponValidating" class="fa-solid fa-circle-notch fa-spin"></i>
                <span v-else>Aplicar</span>
              </button>
            </div>
            <div v-if="couponError" class="mt-1.5 text-sm text-red-700" role="alert">
              <i class="fa-solid fa-triangle-exclamation mr-1"></i>{{ couponError }}
            </div>
          </div>

          <!-- Manual discounts -->
          <div>
            <div class="flex items-center gap-2 mb-3">
              <i class="fa-solid fa-circle-minus text-blue-400 text-xs w-3.5 text-center"></i>
              <span class="text-xs font-bold text-gray-500 uppercase tracking-wide">Descuento manual</span>
            </div>
            <div v-if="manualDiscounts.length > 0" class="space-y-2 mb-3">
              <div v-for="(disc, idx) in manualDiscounts" :key="idx"
                class="flex items-center gap-3 px-3 py-2.5 bg-blue-50 border border-blue-200 rounded-xl">
                <div class="flex-1 min-w-0">
                  <div class="text-sm font-semibold text-gray-800">{{ disc.description }}</div>
                  <div class="text-sm text-blue-800">-${{ Number(disc.amount).toLocaleString('es-MX') }}</div>
                </div>
                <button @click="manualDiscounts.splice(idx, 1)" :aria-label="`Quitar ${disc.description}`"
                  class="flex-shrink-0 -my-1 -mr-1.5 w-11 h-11 flex items-center justify-center rounded-lg hover:bg-red-100 text-gray-600 hover:text-red-600 transition-colors">
                  <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </div>
            </div>
            <div class="flex gap-2">
              <input v-model="newDiscount.description" aria-label="Descripción del descuento"
                class="flex-1 min-w-0 min-h-[44px] px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
                placeholder="Descripción" style="font-size: 16px;" />
              <input v-model.number="newDiscount.amount" type="number" inputmode="decimal" aria-label="Monto del descuento" min="1"
                class="w-24 min-h-[44px] px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
                placeholder="$0" style="font-size: 16px;" />
              <button @click="addDiscount" aria-label="Agregar descuento" :disabled="!newDiscount.description.trim() || !(newDiscount.amount > 0)"
                class="flex-shrink-0 flex items-center justify-center w-11 h-11 rounded-xl bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <i class="fa-solid fa-plus" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- ── Step 5: Descripción ── -->
        <div v-if="currentStep === 5">
          <h2 class="text-xl font-bold text-gray-900 mb-1">Notas adicionales</h2>
          <p class="text-sm text-gray-600 mb-5">Opcionales — agrega cualquier detalle relevante del evento.</p>
          <textarea v-model="description" aria-label="Notas del evento" rows="6"
            class="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400 transition-all"
            placeholder="Ej: Cumpleaños de 15 años, requieren decoración especial, acceso a las 16:00..."
            style="font-size: 16px;"></textarea>
        </div>

        <!-- ── Step 6: Resumen ── -->
        <div v-if="currentStep === 6">
          <h2 class="text-xl font-bold text-gray-900 mb-1">Resumen de la reserva</h2>
          <p class="text-sm text-gray-600 mb-5">Revisa los detalles antes de crear la reserva.</p>

          <div class="space-y-3">
            <!-- Client -->
            <div class="px-4 py-4 bg-white rounded-xl border border-gray-100 shadow-sm">
              <div class="flex items-center gap-2 mb-2">
                <i class="fa-solid fa-user text-primary-400 text-xs w-3.5 text-center"></i>
                <span class="text-xs font-bold text-gray-600 uppercase tracking-wide">Cliente</span>
              </div>
              <div class="font-semibold text-gray-900">{{ clientDisplayName }}</div>
              <div v-if="clientDisplayEmail" class="text-sm text-gray-600 mt-0.5">{{ clientDisplayEmail }}</div>
              <div v-if="clientDisplayPhone" class="text-sm text-gray-600">{{ clientDisplayPhone }}</div>
              <div v-if="clientMode === 'guest'" class="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 border border-amber-200 rounded-full text-xs text-amber-700 font-medium">
                <i class="fa-solid fa-user-plus text-xs"></i> Cuenta invitada
              </div>
            </div>

            <!-- Date -->
            <div class="px-4 py-4 bg-white rounded-xl border border-gray-100 shadow-sm">
              <div class="flex items-center gap-2 mb-2">
                <i class="fa-solid fa-calendar text-primary-400 text-xs w-3.5 text-center"></i>
                <span class="text-xs font-bold text-gray-600 uppercase tracking-wide">Fecha</span>
              </div>
              <div class="font-semibold text-gray-900 first-letter:uppercase">{{ formatDate(selectedDate) }}</div>
            </div>

            <!-- Package + extras -->
            <div class="px-4 py-4 bg-white rounded-xl border border-gray-100 shadow-sm">
              <div class="flex items-center gap-2 mb-2">
                <i class="fa-solid fa-box text-primary-400 text-xs w-3.5 text-center"></i>
                <span class="text-xs font-bold text-gray-600 uppercase tracking-wide">Paquete</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="font-semibold text-gray-900">{{ selectedPackage?.title }}</span>
                <span class="text-gray-500">${{ Math.round(selectedPackage?.price || 0).toLocaleString('es-MX') }}</span>
              </div>
              <div class="text-xs text-gray-600 mt-0.5">{{ selectedPackage?.n_people }} personas</div>
              <template v-if="selectedExtras.length > 0">
                <div class="mt-2 pt-2 border-t border-gray-100 space-y-1">
                  <div v-for="extra in selectedExtras" :key="extra.id" class="flex justify-between text-sm text-gray-600">
                    <span>{{ extra.name }}</span>
                    <span>${{ Number(extra.price).toLocaleString('es-MX') }}</span>
                  </div>
                </div>
              </template>
            </div>

            <!-- Charges & discounts (only if any) -->
            <div v-if="customCharges.length > 0 || couponPreview || manualDiscounts.length > 0"
              class="px-4 py-4 bg-white rounded-xl border border-gray-100 shadow-sm">
              <div class="flex items-center gap-2 mb-2">
                <i class="fa-solid fa-receipt text-primary-400 text-xs w-3.5 text-center"></i>
                <span class="text-xs font-bold text-gray-600 uppercase tracking-wide">Ajustes</span>
              </div>
              <div v-for="(charge, idx) in customCharges" :key="`c${idx}`" class="flex justify-between text-sm mt-1">
                <span class="text-orange-700">{{ charge.description }}</span>
                <span class="text-orange-700 font-medium">+${{ Number(charge.price).toLocaleString('es-MX') }}</span>
              </div>
              <div v-if="couponPreview" class="flex justify-between text-sm mt-1">
                <span class="text-green-700">{{ couponPreview.label || couponCode }}</span>
                <span class="text-green-700 font-medium">-${{ Math.round(Number(couponPreview.computed_discount)).toLocaleString('es-MX') }}</span>
              </div>
              <div v-for="(disc, idx) in manualDiscounts" :key="`d${idx}`" class="flex justify-between text-sm mt-1">
                <span class="text-blue-700">{{ disc.description }}</span>
                <span class="text-blue-600 font-medium">-${{ Number(disc.amount).toLocaleString('es-MX') }}</span>
              </div>
            </div>

            <!-- Description -->
            <div v-if="description.trim()" class="px-4 py-4 bg-white rounded-xl border border-gray-100 shadow-sm">
              <div class="flex items-center gap-2 mb-2">
                <i class="fa-solid fa-note-sticky text-primary-400 text-xs w-3.5 text-center"></i>
                <span class="text-xs font-bold text-gray-600 uppercase tracking-wide">Notas</span>
              </div>
              <div class="text-sm text-gray-700 whitespace-pre-line">{{ description }}</div>
            </div>

            <!-- Initial status -->
            <div class="px-4 py-4 bg-white rounded-xl border border-gray-100 shadow-sm">
              <div class="flex items-center gap-2 mb-2">
                <i class="fa-solid fa-circle-dot text-primary-400 text-xs w-3.5 text-center"></i>
                <span class="text-xs font-bold text-gray-600 uppercase tracking-wide">Estado inicial</span>
              </div>
              <select v-model="initialStatus" aria-label="Estado inicial"
                class="w-full min-h-[44px] px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-200"
                style="font-size: 16px;">
                <option value="solicitud">Solicitud</option>
                <option value="aceptacion">Aceptación</option>
                <option value="apartado">Apartado</option>
                <option value="liquidado">Liquidado</option>
              </select>
            </div>
          </div>

          <!-- Total breakdown -->
          <div class="mt-4 px-4 py-3 bg-primary-50 border border-primary-200 rounded-xl space-y-1">
            <div class="flex justify-between text-sm text-primary-800">
              <span>Subtotal</span>
              <span>${{ subtotalPrice.toLocaleString('es-MX') }}</span>
            </div>
            <div v-if="totalAdjustments !== 0" class="flex justify-between text-sm"
              :class="totalAdjustments > 0 ? 'text-orange-800' : 'text-green-800'">
              <span>Ajustes</span>
              <span>{{ totalAdjustments > 0 ? '+' : '' }}${{ totalAdjustments.toLocaleString('es-MX') }}</span>
            </div>
            <div class="flex justify-between font-bold text-primary-700 text-base pt-1 border-t border-primary-200">
              <span>Total estimado</span>
              <span>${{ totalPrice.toLocaleString('es-MX') }}</span>
            </div>
          </div>

          <div v-if="submitError" class="mt-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700" role="alert">
            <i class="fa-solid fa-triangle-exclamation mr-1.5"></i>{{ submitError }}
          </div>
        </div>

      </div>
    </div>

    <!-- Bottom action bar -->
    <div class="fixed bottom-0 left-0 right-0 md:left-64 bg-white border-t border-gray-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex gap-2">
      <button v-if="currentStep > 0" @click="prevStep"
        class="flex items-center justify-center gap-1.5 px-3 min-h-[44px] rounded-xl border border-gray-300 text-sm sm:px-4 font-semibold text-gray-600 hover:bg-gray-50 transition-colors flex-shrink-0">
        <i class="fa-solid fa-arrow-left text-xs"></i> Atrás
      </button>
      <button v-if="isOptionalStep" @click="currentStep++"
        class="flex items-center justify-center px-3 min-h-[44px] rounded-xl border border-gray-300 text-sm sm:px-4 font-semibold text-gray-600 hover:bg-gray-50 transition-colors flex-shrink-0">
        Omitir
      </button>
      <button @click="handleNext" :disabled="!canProceed || submitting"
        class="flex-1 flex items-center justify-center gap-2 px-3 min-h-[44px] rounded-xl bg-primary-600 text-white text-sm font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary-700 active:scale-[0.98]">
        <i v-if="submitting" class="fa-solid fa-circle-notch fa-spin"></i>
        <template v-else>
          {{ currentStep === STEPS.length - 1 ? 'Crear Reserva' : 'Continuar' }}
          <i v-if="currentStep < STEPS.length - 1" class="fa-solid fa-arrow-right text-xs"></i>
        </template>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import AdminSidebar from '@/components/AdminSidebar.vue'
import CatalogIcon from '@/components/admin/CatalogIcon.vue'
import ToggleGroup from '@/components/admin/ToggleGroup.vue'
import CalendarPicker from '@/ReservarForm/CalendarPicker.vue'
import api from '@/services/api'
import { createBooking, isDateTaken } from '@/services/bookings'
import { parseDay, toDateString, toVenueDateTime } from '@/utils/dates'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const STEPS = ['Cliente', 'Fecha', 'Paquete', 'Extras', 'Cargos y Descuentos', 'Descripción', 'Resumen']
const OPTIONAL_STEPS = new Set([3, 4, 5])

const CLIENT_MODES = { registered: 'Ya registrado', guest: 'Nuevo cliente' }

const currentStep = ref(0)

// ── Step 0: Client ──
const clientMode = ref('registered')
const userSearchQuery = ref('')
const userSearchResults = ref([])
const userSearchLoading = ref(false)
const selectedUser = ref(null)
const guestForm = ref({ first_name: '', last_name: '', phone: '', email: '' })
let searchDebounce = null

// ── Step 1: Date ──
// The schedule links here with the day already chosen: /reservas/nueva?fecha=2027-02-10
const selectedDate = ref(/^\d{4}-\d{2}-\d{2}$/.test(route.query.fecha) ? parseDay(route.query.fecha) : null)

// ── Step 2: Package ──
const packages = ref([])
const packagesLoading = ref(false)
const selectedPackage = ref(null)

// ── Step 3: Extras ──
const extras = ref([])
const extrasLoading = ref(false)
const selectedExtras = ref([])

// ── Step 4: Charges & Discounts ──
const customCharges = ref([])
const newCharge = ref({ description: '', price: null })
const couponInput = ref('')
const couponCode = ref('')
const couponPreview = ref(null)
const couponValidating = ref(false)
const couponError = ref('')
const manualDiscounts = ref([])
const newDiscount = ref({ description: '', amount: null })

// ── Step 5: Description ──
const description = ref('')

// ── Step 6: Summary ──
const initialStatus = ref('solicitud')
const submitting = ref(false)
const submitError = ref('')

const isOptionalStep = computed(() => OPTIONAL_STEPS.has(currentStep.value))

const canProceed = computed(() => {
  switch (currentStep.value) {
    case 0:
      if (clientMode.value === 'registered') return !!selectedUser.value
      return !!(guestForm.value.first_name.trim() && guestForm.value.last_name.trim() && guestForm.value.phone.trim())
    case 1: return !!selectedDate.value
    case 2: return !!selectedPackage.value
    default: return true
  }
})

const clientDisplayName = computed(() => {
  if (clientMode.value === 'registered' && selectedUser.value)
    return `${selectedUser.value.first_name} ${selectedUser.value.last_name}`
  if (clientMode.value === 'guest')
    return `${guestForm.value.first_name} ${guestForm.value.last_name}`.trim() || '—'
  return '—'
})
const clientDisplayEmail = computed(() => clientMode.value === 'registered' ? (selectedUser.value?.email || '') : guestForm.value.email)
const clientDisplayPhone = computed(() => clientMode.value === 'registered' ? (selectedUser.value?.phone || '') : guestForm.value.phone)

const subtotalPrice = computed(() => {
  const pkg = Number(selectedPackage.value?.price || 0)
  const extrasSum = selectedExtras.value.reduce((s, e) => s + Number(e.price), 0)
  return Math.round(pkg + extrasSum)
})

const totalAdjustments = computed(() => {
  const charges = customCharges.value.reduce((s, c) => s + Number(c.price), 0)
  const couponDiscount = couponPreview.value ? Number(couponPreview.value.computed_discount) : 0
  const manualDisc = manualDiscounts.value.reduce((s, d) => s + Number(d.amount), 0)
  return Math.round(charges - couponDiscount - manualDisc)
})

const totalPrice = computed(() => Math.max(0, subtotalPrice.value + totalAdjustments.value))

function formatDate(date) {
  if (!date) return '—'
  const d = date instanceof Date ? date : new Date(date)
  return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

function handleBack() {
  if (currentStep.value === 0) router.push('/reservas')
  else prevStep()
}

function prevStep() {
  if (currentStep.value > 0) currentStep.value--
}

async function handleNext() {
  if (currentStep.value === STEPS.length - 1) {
    await submitBooking()
  } else {
    if (!canProceed.value) return
    currentStep.value++
    onStepEnter(currentStep.value)
  }
}

function onStepEnter(step) {
  if (step === 2 && packages.value.length === 0) fetchPackages()
  if (step === 3 && extras.value.length === 0) fetchExtras()
}

// ── User search ──
function onUserSearch() {
  clearTimeout(searchDebounce)
  if (userSearchQuery.value.length < 2) { userSearchResults.value = []; return }
  searchDebounce = setTimeout(searchUsers, 350)
}

async function searchUsers() {
  userSearchLoading.value = true
  try {
    const res = await api.get('/api/users/list/', { params: { q: userSearchQuery.value } })
    userSearchResults.value = res.data?.results ?? res.data ?? []
  } catch { userSearchResults.value = [] }
  finally { userSearchLoading.value = false }
}

function selectUser(u) { selectedUser.value = u }

// ── Packages ──
async function fetchPackages() {
  packagesLoading.value = true
  try {
    const res = await api.get('/api/bookings/packages/?limit=100')
    packages.value = res.data?.results ?? res.data ?? []
  } catch { packages.value = [] }
  finally { packagesLoading.value = false }
}

// ── Extras ──
async function fetchExtras() {
  extrasLoading.value = true
  try {
    const res = await api.get('/api/bookings/extras/?limit=100')
    extras.value = (res.data?.results ?? res.data ?? []).filter(e => e.is_active !== false)
  } catch { extras.value = [] }
  finally { extrasLoading.value = false }
}

function toggleExtra(extra) {
  const idx = selectedExtras.value.findIndex(e => e.id === extra.id)
  if (idx >= 0) selectedExtras.value.splice(idx, 1)
  else selectedExtras.value.push(extra)
}

function isExtraSelected(id) { return selectedExtras.value.some(e => e.id === id) }

// ── Custom charges ──
function addCharge() {
  if (!newCharge.value.description.trim() || !(newCharge.value.price > 0)) return
  customCharges.value.push({ description: newCharge.value.description.trim(), price: newCharge.value.price })
  newCharge.value = { description: '', price: null }
}

// ── Coupon ──
async function validateCoupon() {
  if (!couponInput.value.trim() || couponValidating.value) return
  couponValidating.value = true
  couponError.value = ''
  try {
    const res = await api.post('/api/bookings/bookings/validate_coupon_code/', {
      code: couponInput.value.trim(),
      subtotal: subtotalPrice.value,
    })
    couponCode.value = couponInput.value.trim()
    couponPreview.value = res.data
  } catch (err) {
    couponError.value = err.response?.data?.detail || 'Cupón inválido o expirado'
    couponPreview.value = null
    couponCode.value = ''
  } finally {
    couponValidating.value = false
  }
}

function removeCoupon() {
  couponCode.value = ''
  couponPreview.value = null
  couponInput.value = ''
  couponError.value = ''
}

// ── Manual discounts ──
function addDiscount() {
  if (!newDiscount.value.description.trim() || !(newDiscount.value.amount > 0)) return
  manualDiscounts.value.push({ description: newDiscount.value.description.trim(), amount: newDiscount.value.amount })
  newDiscount.value = { description: '', amount: null }
}

// ── Submit ──
async function submitBooking() {
  submitting.value = true
  submitError.value = ''
  try {
    const eventDate = toVenueDateTime(toDateString(selectedDate.value))
    const payload = {
      package_id: selectedPackage.value.id,
      start_datetime: eventDate,
      end_datetime: eventDate,
      extra_service_ids: selectedExtras.value.map(e => e.id),
      description: description.value || '',
      status: initialStatus.value,
    }

    if (clientMode.value === 'registered' && selectedUser.value) {
      payload.user_id = selectedUser.value.id
    } else if (clientMode.value === 'guest') {
      payload.guest_first_name = guestForm.value.first_name.trim()
      payload.guest_last_name = guestForm.value.last_name.trim()
      payload.guest_phone = guestForm.value.phone.trim()
      payload.guest_email = guestForm.value.email.trim()
    }

    const { id: bookingId } = await createBooking(payload, selectedPackage.value.title)

    // The booking already exists from here on, so a failure below must not look like
    // the booking failed: retrying would only collide with the one just created.
    const notApplied = []

    // Apply custom charges
    for (const charge of customCharges.value) {
      try {
        await api.post(`/api/bookings/bookings/${bookingId}/add_custom_charge/`, {
          description: charge.description,
          price: charge.price,
        })
      } catch {
        notApplied.push(`el cargo "${charge.description}"`)
      }
    }

    // Apply coupon
    if (couponCode.value && couponPreview.value) {
      try {
        await api.post(`/api/bookings/bookings/${bookingId}/apply_coupon/`, {
          code: couponCode.value,
        })
      } catch {
        notApplied.push(`el cupón "${couponCode.value}"`)
      }
    }

    // Apply manual discounts
    for (const disc of manualDiscounts.value) {
      try {
        await api.post(`/api/bookings/bookings/${bookingId}/add_discount/`, {
          description: disc.description,
          amount: disc.amount,
        })
      } catch {
        notApplied.push(`el descuento "${disc.description}"`)
      }
    }

    toast.success('Reserva creada exitosamente')
    if (notApplied.length) {
      toast.warning(`La reserva se creó, pero no se pudo aplicar ${notApplied.join(' ni ')}. Agrégalo desde el detalle.`, { timeout: 12000 })
    }
    router.push(`/detalle-reserva/${bookingId}`)
  } catch (err) {
    const data = err.response?.data
    if (isDateTaken(err)) {
      submitError.value = 'Esta fecha ya está ocupada. Elige otra fecha.'
    } else if (data && typeof data === 'object') {
      submitError.value = Object.values(data).flat().join(' ')
    } else {
      submitError.value = 'No se pudo confirmar la reserva. Revisa tu conexión e intenta de nuevo.'
    }
  } finally {
    submitting.value = false
  }
}
</script>
