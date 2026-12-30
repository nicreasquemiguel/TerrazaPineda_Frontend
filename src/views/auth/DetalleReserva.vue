<template>
  <div>
  <div class="pt-2 pb-16 min-h-screen bg-gray-50">
    <!-- Loading state -->
    <TpLoader v-if="loading" text="Cargando evento..." />

    <!-- Event content when loaded -->
    <div v-else-if="event" class="px-4 mx-auto max-w-6xl sm:px-6 lg:px-8">
      <router-link :to="isStaff ? '/reservas' : '/mis-reservas'" class="inline-flex gap-2 items-center font-semibold text-primary-700 min-h-[44px] hover:underline">
        <i class="text-sm fa-solid fa-arrow-left" aria-hidden="true"></i>{{ isStaff ? 'Reservas' : 'Mis reservas' }}
      </router-link>

      <EventHeader :booking="event" :payments="allPayments" :minimum-deposit="minimumDeposit" :staff="!!isStaff" class="mb-4" @pay="goToPay" @review="goTo('historial')">
        <div v-if="isStaff && event.status === 'solicitud'" class="grid grid-cols-2 gap-3 mt-4 sm:flex">
          <button type="button" class="btn-primary" :disabled="isSubmitting" @click="approveBooking">
            <i class="fa-solid fa-check" aria-hidden="true"></i>{{ isSubmitting ? 'Procesando...' : 'Aprobar' }}
          </button>
          <button type="button" class="text-red-700 bg-white border-red-300 btn hover:bg-red-50" :disabled="isSubmitting" @click="dialog = 'reject'">Rechazar</button>
        </div>
      </EventHeader>

      <PushOptIn v-if="!['cancelado', 'rechazado', 'finalizado'].includes(event.status)" prompt class="mb-4" />

      <!-- On phones it is one column and "order" decides it: steps, details and payments, then the rest -->
      <div class="flex flex-col gap-4 lg:grid lg:grid-cols-[1fr_21rem] lg:items-start">
        <div class="flex flex-col order-3 gap-4 min-w-0 lg:order-none">

          <!-- Package, extras and total -->
          <section class="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm">
            <h2 class="mb-2 text-lg font-bold text-gray-900">{{ isStaff ? 'Paquete y extras' : 'Tu paquete y extras' }}</h2>
            <ul class="divide-y divide-gray-200">
              <li class="flex gap-3 items-center py-3">
                <div class="flex-1 min-w-0">
                  <p class="font-semibold text-gray-900">{{ event.package?.title }}</p>
                  <p class="text-sm text-gray-600">{{ event.package?.n_people }} personas</p>
                </div>
                <button v-if="!isLocked" type="button" class="inline-flex gap-1.5 items-center px-3 text-sm font-semibold rounded-lg text-primary-700 shrink-0 min-h-[44px] hover:bg-primary-50" @click="dialog = 'package'">Cambiar<span class="sr-only"> paquete</span></button>
                <span class="font-semibold text-gray-900">{{ formatMoney(packageBookedPrice) }}</span>
              </li>
              <li v-for="line in lines" :key="line.key" class="flex flex-wrap gap-x-3 items-center min-h-[3.25rem]" :class="line.amount < 0 ? 'text-green-800' : 'text-gray-900'">
                <span class="flex-1 min-w-0 break-words">{{ line.name }}</span>
                <button v-if="line.remove && lineToRemove !== line.key" type="button" class="w-11 h-11 text-gray-600 rounded-lg shrink-0 hover:text-red-700 hover:bg-red-50" :aria-label="`Quitar ${line.name}`" @click="lineToRemove = line.key">
                  <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
                </button>
                <span class="font-semibold">{{ formatMoney(line.amount) }}</span>
                <span v-if="lineToRemove === line.key" class="flex gap-2 justify-end pb-2 w-full">
                  <button type="button" class="px-4 text-sm text-red-700 bg-white border-red-300 btn hover:bg-red-50" :disabled="removingLine" @click="removeLine(line)">{{ removingLine ? 'Quitando...' : 'Sí, quitar' }}</button>
                  <button type="button" class="px-4 text-sm text-gray-800 bg-white border-gray-300 btn hover:bg-gray-50" @click="lineToRemove = null">No</button>
                </span>
              </li>
            </ul>
            <dl class="pt-3 border-t-2 border-gray-900">
              <div class="flex justify-between text-lg font-bold text-gray-900"><dt>Total</dt><dd>{{ formatMoney(event.total_price) }}</dd></div>
            </dl>
            <div v-if="!isLocked" class="flex flex-wrap gap-2 mt-4">
              <button type="button" class="px-4 text-sm btn-secondary" @click="dialog = 'extras'"><i class="fa-solid fa-plus" aria-hidden="true"></i>Agregar extras</button>
              <button v-if="isStaff" type="button" class="px-4 text-sm btn-secondary" @click="dialog = 'charge'"><i class="fa-solid fa-plus" aria-hidden="true"></i>Cargo</button>
              <button v-if="isStaff" type="button" class="px-4 text-sm btn-secondary" @click="dialog = 'discount'"><i class="fa-solid fa-minus" aria-hidden="true"></i>Descuento</button>
              <button type="button" class="px-4 text-sm btn-secondary" @click="dialog = 'coupon'"><i class="fa-solid fa-ticket" aria-hidden="true"></i>{{ isStaff ? 'Cupón' : 'Tengo un cupón' }}</button>
            </div>
          </section>

          <!-- Payment methods -->
          <section v-if="canPay" id="pagar" class="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm scroll-mt-20">
            <h2 class="text-lg font-bold text-gray-900">{{ isStaff ? 'Registrar un pago' : 'Elige cómo pagar' }}</h2>
            <p class="mb-4 text-gray-700">{{ isStaff ? 'Falta cobrar' : 'Te falta pagar' }} <strong>{{ formatMoney(remainingAmount) }}</strong>.<template v-if="toReserve">{{ isStaff ? ' El mínimo para apartar la fecha es' : ' Puedes apartar tu fecha con' }} <strong>{{ formatMoney(toReserve) }}</strong>{{ isStaff ? '' : ' y pagar el resto después' }}.</template></p>
            <div class="space-y-3">
              <!-- Stripe Payment Accordion -->
              <div class="overflow-hidden bg-white rounded-xl border border-gray-200">
                <button 
                  @click="selectedPaymentMethod = selectedPaymentMethod === 'stripe' ? '' : 'stripe'"
                  type="button"
                  :aria-expanded="selectedPaymentMethod === 'stripe'"
                  class="flex justify-between items-center p-4 w-full text-left transition-colors hover:bg-gray-50"
                >
                  <div class="flex gap-3 items-center">
                    <div class="flex justify-center items-center w-10 h-10 text-gray-600 shrink-0">
                      <i aria-hidden="true" class="text-lg fa-brands fa-stripe"></i>
                    </div>
                    <div>
                      <div class="font-semibold text-gray-900">Tarjeta</div>
                      <div class="text-sm text-gray-600">Visa, Mastercard, Amex. Se suma la comisión.</div>
                    </div>
                  </div>
                  <i class="text-gray-600 transition-transform fa-solid fa-chevron-down" aria-hidden="true" :class="{ 'rotate-180': selectedPaymentMethod === 'stripe' }"></i>
                </button>
                
                <div v-if="selectedPaymentMethod === 'stripe'" class="p-4 border-t border-gray-200">
                  <AmountField id="monto-tarjeta" v-model="paymentAmount" :min="minimumPayment" :max="remainingAmount" />
                  <FeeLines v-if="canSendPayment" platform="Stripe" :amount="paymentAmount" :fee="stripeCommission" :total="stripeTotalCharge" />
                  <button type="button" class="w-full btn-primary" :disabled="!canSendPayment || isPaying" @click="pagar()">
                    {{ isPaying ? 'Procesando...' : canSendPayment ? `Pagar ${formatMoney(stripeTotalCharge)} con tarjeta` : 'Pagar con tarjeta' }}
                  </button>
                </div>
              </div>

              <!-- MercadoPago Payment Accordion -->
              <div class="overflow-hidden bg-white rounded-xl border border-gray-200">
                <button 
                  @click="selectedPaymentMethod = selectedPaymentMethod === 'mercadopago' ? '' : 'mercadopago'"
                  type="button"
                  :aria-expanded="selectedPaymentMethod === 'mercadopago'"
                  class="flex justify-between items-center p-4 w-full text-left transition-colors hover:bg-gray-50"
                >
                  <div class="flex gap-3 items-center">
                    <div class="flex justify-center items-center w-10 h-10 text-gray-600 shrink-0">
                      <i aria-hidden="true" class="text-lg fa-brands fa-cc-mastercard"></i>
                    </div>
                    <div>
                      <div class="font-semibold text-gray-900">MercadoPago</div>
                      <div class="text-sm text-gray-600">Tarjetas y efectivo en Oxxo. Se suma la comisión.</div>
                    </div>
                  </div>
                  <i class="text-gray-600 transition-transform fa-solid fa-chevron-down" aria-hidden="true" :class="{ 'rotate-180': selectedPaymentMethod === 'mercadopago' }"></i>
                </button>
                
                <div v-if="selectedPaymentMethod === 'mercadopago'" class="p-4 border-t border-gray-200">

                  <!-- Amount selection (hidden once preference is ready) -->
                  <template v-if="!mpPreferenceId">
                    <AmountField id="monto-mercadopago" v-model="paymentAmount" :min="minimumPayment" :max="remainingAmount" />
                    <PillChoice v-model="mpPaymentType" label="¿Con qué vas a pagar?" :options="{ card: 'Tarjeta o SPEI', cash: 'Efectivo en Oxxo' }" />
                    <FeeLines v-if="canSendPayment" platform="MercadoPago" :amount="paymentAmount" :fee="mpCommission" :total="mpTotalCharge" />
                    <button type="button" class="w-full btn-primary" :disabled="!canSendPayment || isPaying" @click="pagarMercadoPago()">
                      {{ isPaying ? 'Procesando...' : canSendPayment ? `Pagar ${formatMoney(mpTotalCharge)} en MercadoPago` : 'Pagar en MercadoPago' }}
                    </button>
                  </template>

                  <!-- Wallet Brick rendered after preference_id is obtained -->
                  <template v-else>
                    <p class="mb-3 text-center text-gray-700">Toca el botón para pagar <strong>{{ formatMoney(mpTotalCharge) }}</strong> en MercadoPago.</p>
                    <div id="walletBrick_container" style="min-height: 52px; width: 100%;"></div>
                    <button type="button" class="mt-3 w-full btn-secondary" @click="resetMpBrick">Cambiar el monto</button>
                  </template>
                </div>
              </div>

              <!-- Bank Transfer Payment Accordion -->
              <div class="overflow-hidden bg-white rounded-xl border border-gray-200">
                <button 
                  @click="selectedPaymentMethod = selectedPaymentMethod === 'transfer' ? '' : 'transfer'"
                  type="button"
                  :aria-expanded="selectedPaymentMethod === 'transfer'"
                  class="flex justify-between items-center p-4 w-full text-left transition-colors hover:bg-gray-50"
                >
                  <div class="flex gap-3 items-center">
                    <div class="flex justify-center items-center w-10 h-10 text-gray-600 shrink-0">
                      <i aria-hidden="true" class="text-lg fa-solid fa-money-bill-transfer"></i>
                    </div>
                    <div>
                      <div class="font-semibold text-gray-900">Transferencia o depósito</div>
                      <div class="text-sm text-gray-600">{{ isStaff ? 'Registra la que recibiste, con su comprobante' : 'Mándanos la foto de tu comprobante' }}</div>
                    </div>
                  </div>
                  <i class="text-gray-600 transition-transform fa-solid fa-chevron-down" aria-hidden="true" :class="{ 'rotate-180': selectedPaymentMethod === 'transfer' }"></i>
                </button>
                
                <div v-if="selectedPaymentMethod === 'transfer'" class="p-4 border-t border-gray-200">
                  
                  <AmountField id="monto-transferencia" v-model="transferAmount" :label="isStaff ? '¿Cuánto recibiste?' : undefined" :min="minimumPayment" :max="remainingAmount" />

                  <BankDetails v-if="!isStaff" />

                  <!-- Upload de comprobante -->
                  <div class="mb-4">
                    <p class="mb-2 font-semibold text-gray-900">Comprobante</p>
                    <div class="p-6 text-center rounded-lg border-2 border-gray-300 border-dashed transition-colors hover:border-primary-400">
                      <input 
                        type="file" 
                        accept="image/*"
                        @change="handleFileUpload" 
                        class="hidden" 
                        ref="fileInput"
                      />
                      <button v-if="!uploadedFile" type="button" class="w-full" @click="$refs.fileInput.click()">
                        <i class="mb-2 text-3xl text-gray-500 fa-solid fa-camera" aria-hidden="true"></i>
                        <span class="block font-semibold text-primary-700">Elegir foto del comprobante</span>
                        <span class="block mt-1 text-sm text-gray-600">Hasta 10 MB</span>
                      </button>
                      <div v-else class="flex justify-between items-center">
                        <div class="flex gap-3 items-center">
                          <i aria-hidden="true" class="text-green-500 fa-solid fa-check-circle"></i>
                          <span class="text-sm font-medium text-gray-700 break-all">{{ uploadedFile.name }}</span>
                        </div>
                        <button type="button" aria-label="Quitar la foto" @click="removeFile" class="w-11 h-11 text-red-700 rounded-lg shrink-0 hover:bg-red-50">
                          <i aria-hidden="true" class="fa-solid fa-times"></i>
                        </button>
                      </div>
                    </div>
                  </div>

                  <button type="button" class="w-full btn-primary" :disabled="!transferAmount || transferAmount < minimumPayment || !uploadedFile || isSubmittingTransfer" @click="submitTransferPayment()">
                    {{ isSubmittingTransfer ? 'Enviando...' : isStaff ? 'Registrar transferencia' : 'Enviar comprobante' }}
                  </button>
                </div>
              </div>

              <!-- Cash Payment Accordion -->
              <div class="overflow-hidden bg-white rounded-xl border border-gray-200">
                <button 
                  @click="selectedPaymentMethod = selectedPaymentMethod === 'cash' ? '' : 'cash'"
                  type="button"
                  :aria-expanded="selectedPaymentMethod === 'cash'"
                  class="flex justify-between items-center p-4 w-full text-left transition-colors hover:bg-gray-50"
                >
                  <div class="flex gap-3 items-center">
                    <div class="flex justify-center items-center w-10 h-10 text-gray-600 shrink-0">
                      <i aria-hidden="true" class="text-lg fa-solid fa-money-bill-wave"></i>
                    </div>
                    <div>
                      <div class="font-semibold text-gray-900">Efectivo</div>
                      <div class="text-sm text-gray-600">{{ isStaff ? 'Registra el dinero que recibiste' : 'Directamente en la terraza, antes de tu evento' }}</div>
                    </div>
                  </div>
                  <i class="text-gray-600 transition-transform fa-solid fa-chevron-down" aria-hidden="true" :class="{ 'rotate-180': selectedPaymentMethod === 'cash' }"></i>
                </button>
                
                <div v-if="selectedPaymentMethod === 'cash'" class="p-4 border-t border-gray-200">

                  <!-- Staff: register cash payment directly -->
                  <template v-if="isStaff">
                    <div class="mb-4">
                      <label for="monto-efectivo" class="block mb-2 font-semibold text-gray-900">¿Cuánto recibiste?</label>
                      <div class="relative">
                        <span class="absolute left-3 top-1/2 text-gray-500 transform -translate-y-1/2">$</span>
                        <input
                          id="monto-efectivo"
                          v-model="cashAmount"
                          type="number"
                          inputmode="decimal"
                          step="0.01"
                          min="0.01"
                          class="py-3 pr-4 pl-8 w-full rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                      <div class="flex flex-wrap gap-2 mt-2">
                        <button type="button" class="px-4 text-sm btn-secondary" @click="cashAmount = String(remainingAmount)">Todo: {{ formatMoney(remainingAmount) }}</button>
                      </div>
                    </div>
                    <button
                      @click="registerCashPayment()"
                      :disabled="!cashAmount || isRegisteringCash"
                      class="w-full btn-primary"
                    >
                      <i class="fa-solid fa-money-bill-wave" aria-hidden="true"></i>
                      {{ isRegisteringCash ? 'Registrando...' : 'Registrar pago en efectivo' }}
                    </button>
                  </template>

                  <!-- Clients agree on a time to bring it -->
                  <template v-else>
                    <p class="mb-4 text-gray-700">Escríbenos para acordar cuándo puedes traerlo.</p>
                    <a :href="whatsappLink(WHATSAPP_PHONE, `Hola, quiero pagar en efectivo mi evento del ${eventDay(event, 'numeric')}.`)" target="_blank" rel="noopener" class="w-full btn-primary">
                      <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>Acordar por WhatsApp
                    </a>
                  </template>
                </div>
              </div>
            </div>
          </section>

        <!-- Payment History -->
        <div v-if="ordersLoading" class="p-4 text-sm text-center text-gray-500 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div class="inline-block mr-2 w-4 h-4 rounded-full border-2 border-gray-400 animate-spin border-t-transparent"></div>
          Cargando historial de pagos...
        </div>
        <PaymentHistory v-else-if="allPayments.length" id="historial" :payments="allPayments" :staff="!!isStaff" class="scroll-mt-20" @changed="reload" />

        <!-- Smart Home Lighting Controls (shown only during the day of the event) -->
        <div v-if="showSmartHomeControls && smartDevices.length" class="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-bold text-gray-900">Control de Luces</h2>
            <div class="flex items-center space-x-2">
              <i aria-hidden="true" class="text-yellow-400 fa-solid fa-lightbulb"></i>
              <span class="text-sm font-medium text-gray-600">Hoy</span>
            </div>
          </div>
          <SmartHomeControls
            :devices="smartDevices"
            :control-fn="controlMyDevice"
            :status-fn="getMyDeviceStatus"
          />
        </div>

        <!-- Review & Rating (shown after steps when finalizado) -->
        <div v-if="event && (event.status === 'finalizado' || event.status_display === 'Finalizado')">
          <div class="p-4 bg-white rounded-2xl border border-gray-200 shadow-sm">
            <div class="flex justify-between items-center mb-3">
              <h2 class="text-sm font-bold text-gray-700">{{ isStaff ? 'Reseña del cliente' : 'Tu reseña' }}</h2>
              <span v-if="reviewLoading" class="text-xs text-gray-500">Cargando…</span>
            </div>

            <!-- Staff: read-only view -->
            <template v-if="isStaff">
              <div v-if="myReview && (myReview.rating || myReview.review)">
                <div class="flex gap-1 items-center mb-2">
                  <span class="text-yellow-400" v-for="s in (myReview.rating || 0)" :key="'rs'+s"><i aria-hidden="true" class="fa-solid fa-star"></i></span>
                  <span class="text-gray-300" v-for="s in (5 - (myReview.rating || 0))" :key="'re'+s"><i aria-hidden="true" class="fa-regular fa-star"></i></span>
                  <span class="ml-2 text-sm text-gray-500">{{ myReview.rating || 0 }}/5</span>
                </div>
                <p class="text-sm text-gray-700 whitespace-pre-line">{{ myReview.review }}</p>
              </div>
              <p v-else class="text-sm text-gray-500 italic">El cliente aún no ha dejado una reseña.</p>
            </template>

            <!-- User: review section -->
            <template v-else>
              <!-- Has review: show read-only + share, with edit toggle -->
              <template v-if="myReview && (myReview.rating || myReview.review)">
                <div v-if="!editingReview">
                  <!-- Read-only display -->
                  <div class="flex gap-1 items-center mb-2">
                    <span class="text-yellow-400" v-for="s in (myReview.rating || 0)" :key="'rs'+s"><i aria-hidden="true" class="fa-solid fa-star"></i></span>
                    <span class="text-gray-300" v-for="s in (5 - (myReview.rating || 0))" :key="'re'+s"><i aria-hidden="true" class="fa-regular fa-star"></i></span>
                    <span class="ml-2 text-sm text-gray-500">{{ myReview.rating || 0 }}/5</span>
                  </div>
                  <p class="text-sm text-gray-700 whitespace-pre-line mb-3">{{ myReview.review }}</p>
                  <button @click="editingReview = true"
                    class="text-xs font-semibold text-primary-600 hover:underline mb-4 inline-block">
                    <i aria-hidden="true" class="fa-solid fa-pen mr-1"></i>Editar reseña
                  </button>

                  <!-- Share — same style as confirmation card -->
                  <div class="mt-4 p-4 bg-gradient-to-br from-accent-900 to-black rounded-2xl border border-accent-700/40">
                    <div class="flex items-center gap-2 mb-1">
                      <span class="text-base">⭐</span>
                      <h3 class="text-sm font-bold text-white">¡Comparte tu experiencia!</h3>
                    </div>
                    <p class="text-xs text-accent-200 mb-3">Genera tu tarjeta y compártela con todos.</p>

                    <!-- Card preview -->
                    <div v-if="reviewCardUrl" class="mb-3">
                      <img :src="reviewCardUrl" alt="Tarjeta de reseña" class="w-full max-w-xs mx-auto rounded-xl shadow-md" />
                      <div class="flex justify-center mt-2">
                        <button @click="loadReviewCard" :disabled="loadingReviewCard"
                          class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-accent-200 text-xs font-medium transition disabled:opacity-50">
                          <svg :class="['h-3.5 w-3.5', loadingReviewCard && 'animate-spin']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                          </svg>
                          {{ loadingReviewCard ? 'Generando...' : 'Nueva tarjeta' }}
                        </button>
                      </div>
                    </div>
                    <div v-else-if="loadingReviewCard" class="flex justify-center py-4">
                      <svg class="animate-spin h-6 w-6 text-accent-300" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                    </div>

                    <!-- Generate button -->
                    <button v-if="!reviewCardUrl && !loadingReviewCard" @click="loadReviewCard"
                      class="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition mb-2">
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                      Generar tarjeta
                    </button>

                    <!-- Share buttons -->
                    <div v-if="reviewCardUrl" class="flex flex-col gap-2">
                      <button v-if="canNativeShare"
                        @click="nativeShareCard(reviewCardApiUrl, '¡Tuve mi evento en Terraza Pineda! ' + '★'.repeat(myReview.rating || 5) + ' ¡Totalmente recomendado!')"
                        class="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-primary-600 text-white text-sm font-bold shadow transition hover:bg-primary-700">
                        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
                        Compartir imagen
                      </button>
                      <div class="flex gap-2">
                        <a :href="`https://wa.me/?text=${encodeURIComponent('¡Tuve mi evento en Terraza Pineda! ' + '★'.repeat(myReview.rating || 5) + ' ¡Totalmente recomendado! terrazapineda.com')}`"
                          target="_blank" rel="noopener"
                          class="flex flex-1 items-center justify-center gap-1.5 py-2 rounded-lg bg-[#25D366] hover:bg-[#1ebe5a] text-white text-sm font-semibold transition">
                          <svg class="h-4 w-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.374 0 0 5.374 0 12c0 2.117.547 4.103 1.504 5.829L.057 23.882l6.233-1.635A11.934 11.934 0 0012 24c6.626 0 12-5.374 12-12 0-6.627-5.374-12-12-12zm0 21.818a9.818 9.818 0 01-4.999-1.369l-.358-.213-3.706.973.989-3.611-.234-.371A9.818 9.818 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182c5.43 0 9.818 4.389 9.818 9.818 0 5.43-4.389 9.818-9.818 9.818z"/></svg>
                          WhatsApp
                        </a>
                        <button @click="copyCardLink(reviewCardUrl)"
                          class="flex flex-1 items-center justify-center gap-1.5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1565d8] text-white text-sm font-semibold transition">
                          <svg class="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                          Copiar
                        </button>
                        <button @click="downloadCard(reviewCardApiUrl, 'terraza-pineda-resena.png')"
                          class="flex flex-1 items-center justify-center gap-1.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition">
                          <svg class="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                          Guardar
                        </button>
                      </div>
                      <div class="text-xs text-accent-300 text-center pt-1 space-y-0.5">
                        <p v-if="canNativeShare">📲 "Compartir imagen" abre Instagram, Facebook y más desde tu cel.</p>
                        <p v-else>📲 En tu cel: usa "Compartir imagen" para subir directo a redes.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Edit form (shown when editingReview=true) -->
                <div v-else>
                  <div class="flex gap-2 items-center mb-3">
                    <button v-for="s in 5" :key="s" type="button" @click="rating = s"
                      class="text-2xl focus:outline-none"
                      :class="s <= (rating || 0) ? 'text-yellow-400' : 'text-gray-300'">
                      <i aria-hidden="true" :class="s <= (rating || 0) ? 'fa-solid fa-star' : 'fa-regular fa-star'"></i>
                    </button>
                    <span class="ml-2 text-sm text-gray-500">{{ rating || 0 }}/5</span>
                  </div>
                  <textarea v-model="reviewText" rows="4"
                    placeholder="Cuéntanos cómo fue tu experiencia"
                    class="p-3 w-full text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"></textarea>
                  <div class="flex gap-2 justify-end items-center mt-3">
                    <button @click="editingReview = false; resetReviewForm()" type="button"
                      class="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 rounded hover:bg-gray-200">Cancelar</button>
                    <button @click="saveReview" :disabled="savingReview || (rating || 0) === 0"
                      class="px-4 py-2 text-sm font-bold text-white bg-primary-600 rounded-lg shadow hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed">
                      <span v-if="savingReview" class="flex gap-2 items-center">
                        <div class="w-4 h-4 rounded-full border-2 border-white animate-spin border-t-transparent"></div>
                        Guardando…
                      </span>
                      <span v-else>Guardar reseña</span>
                    </button>
                  </div>
                </div>
              </template>

              <!-- No review yet: show form directly -->
              <template v-else>
                <div class="flex gap-2 items-center mb-3">
                  <button v-for="s in 5" :key="s" type="button" @click="rating = s"
                    class="text-2xl focus:outline-none"
                    :class="s <= (rating || 0) ? 'text-yellow-400' : 'text-gray-300'">
                    <i aria-hidden="true" :class="s <= (rating || 0) ? 'fa-solid fa-star' : 'fa-regular fa-star'"></i>
                  </button>
                  <span class="ml-2 text-sm text-gray-500">{{ rating || 0 }}/5</span>
                </div>
                <textarea v-model="reviewText" rows="4"
                  placeholder="Cuéntanos cómo fue tu experiencia"
                  class="p-3 w-full text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"></textarea>
                <div class="flex gap-2 justify-end items-center mt-3">
                  <button @click="resetReviewForm" type="button"
                    class="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 rounded hover:bg-gray-200">Limpiar</button>
                  <button @click="saveReview" :disabled="savingReview || (rating || 0) === 0"
                    class="px-4 py-2 text-sm font-bold text-white bg-primary-600 rounded-lg shadow hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed">
                    <span v-if="savingReview" class="flex gap-2 items-center">
                      <div class="w-4 h-4 rounded-full border-2 border-white animate-spin border-t-transparent"></div>
                      Guardando…
                    </span>
                    <span v-else>Guardar reseña</span>
                  </button>
                </div>
              </template>
            </template><!-- /v-else user -->
          </div>
        </div><!-- /Review -->

          <!-- Schedule and notes -->
          <section v-if="isStaff || cleanDescription(event.description)" class="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm">
            <h2 class="mb-1 text-lg font-bold text-gray-900">{{ isStaff ? 'Horario y descripción' : 'Descripción' }}</h2>
            <div v-if="isStaff" class="mb-3 border-b border-gray-200 divide-y divide-gray-200">
              <div class="flex flex-wrap gap-3 justify-between items-center py-2">
                <div v-if="!editingTimes"><p class="text-sm text-gray-600">Horario</p><p class="font-semibold text-gray-900">{{ clock(event.start_datetime.slice(11, 16)) }} a {{ clock(event.end_datetime.slice(11, 16)) }}</p></div>
                <button v-if="!editingTimes" type="button" class="inline-flex gap-1.5 items-center px-3 -mr-3 text-sm font-semibold rounded-lg text-primary-700 shrink-0 min-h-[44px] hover:bg-primary-50" @click="openTimeEdit">Cambiar<span class="sr-only"> horario</span></button>
                <form v-else class="flex flex-wrap gap-3 items-end" @submit.prevent="saveTimeEdit">
                  <label class="text-sm text-gray-600">Inicio<input v-model="editStartTime" type="time" required class="block mt-1 rounded-xl border border-gray-300 px-3 min-h-[44px] text-gray-900" /></label>
                  <label class="text-sm text-gray-600">Fin<input v-model="editEndTime" type="time" required class="block mt-1 rounded-xl border border-gray-300 px-3 min-h-[44px] text-gray-900" /></label>
                  <button type="submit" class="px-4 text-sm btn-primary" :disabled="savingTimes">{{ savingTimes ? 'Guardando...' : 'Guardar' }}</button>
                  <button type="button" class="px-4 text-sm btn-secondary" @click="editingTimes = false">Cancelar</button>
                </form>
              </div>
              <div class="flex flex-wrap gap-3 justify-between items-center py-2">
                <div v-if="!editingHoraEntrega"><p class="text-sm text-gray-600">Hora de llegada</p><p class="font-semibold text-gray-900">{{ clock(arrivalTime) }}</p></div>
                <button v-if="!editingHoraEntrega && !isLocked" type="button" class="inline-flex gap-1.5 items-center px-3 -mr-3 text-sm font-semibold rounded-lg text-primary-700 shrink-0 min-h-[44px] hover:bg-primary-50" @click="editingHoraEntrega = true; horaEntregaInput = arrivalTime">Cambiar<span class="sr-only"> hora de llegada</span></button>
                <form v-if="editingHoraEntrega" class="flex flex-wrap gap-3 items-end" @submit.prevent="saveHoraEntrega">
                  <label class="text-sm text-gray-600">Hora de llegada<input v-model="horaEntregaInput" type="time" class="block mt-1 rounded-xl border border-gray-300 px-3 min-h-[44px] text-gray-900" /></label>
                  <button type="submit" class="px-4 text-sm btn-primary" :disabled="horaEntregaLoading">{{ horaEntregaLoading ? 'Guardando...' : 'Guardar' }}</button>
                  <button type="button" class="px-4 text-sm btn-secondary" @click="editingHoraEntrega = false">Cancelar</button>
                </form>
              </div>
            </div>
            <form v-if="editingDescription" @submit.prevent="saveDescription">
              <label for="descripcion" class="block mb-1 text-sm text-gray-600">Descripción</label>
              <textarea id="descripcion" v-model="editDescriptionValue" rows="5" class="p-3 w-full rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"></textarea>
              <div class="flex gap-3 mt-2">
                <button type="submit" class="px-4 text-sm btn-primary" :disabled="savingDescription">{{ savingDescription ? 'Guardando...' : 'Guardar' }}</button>
                <button type="button" class="px-4 text-sm btn-secondary" @click="editingDescription = false">Cancelar</button>
              </div>
            </form>
            <div v-else class="flex gap-3 justify-between items-start">
              <div class="min-w-0">
                <p v-if="isStaff" class="text-sm text-gray-600">Descripción</p>
                <p class="text-gray-900 whitespace-pre-line break-words">{{ cleanDescription(event.description) || 'Sin descripción' }}</p>
              </div>
              <button v-if="isStaff" type="button" class="inline-flex gap-1.5 items-center -mt-2.5 px-3 -mr-3 text-sm font-semibold rounded-lg text-primary-700 shrink-0 min-h-[44px] hover:bg-primary-50" @click="editingDescription = true; editDescriptionValue = cleanDescription(event.description) || ''">Cambiar<span class="sr-only"> descripción</span></button>
            </div>
          </section>
        </div>

        <!-- Second column on wide screens. On phones its parts are spread by their "order" -->
        <div class="contents lg:flex lg:flex-col lg:gap-4">
          <EventSteps v-if="!isClosed(event)" :booking="event" :minimum-deposit="minimumDeposit" :staff="!!isStaff" class="order-1" />

          <!-- Staff: hand over the place and wrap up -->
          <section v-if="isStaff && ['aceptacion', 'apartado', 'liquidado', 'liquidado_entregado', 'entregado', 'finalizado'].includes(event.status)" class="order-2 p-5 bg-white rounded-2xl border border-gray-200 shadow-sm">
            <h2 class="mb-1 text-lg font-bold text-gray-900">Entrega y cierre</h2>
            <p v-if="amountDue(event)" class="text-sm font-semibold text-accent-700">Todavía falta cobrar {{ formatMoney(amountDue(event)) }}.</p>
            <div class="grid gap-3 mt-3">
              <button type="button" :class="daysUntilEvent <= 0 && !event.is_entregado ? 'btn-primary' : 'btn-secondary'" :disabled="entregadoLoading" @click="toggleEntregado">{{ event.is_entregado ? 'Quitar entregado' : 'Marcar entregado' }}</button>
              <button v-if="event.status !== 'finalizado'" type="button" :class="event.is_entregado ? 'btn-primary' : 'btn-secondary'" :disabled="finalizarLoading" @click="finalizarReserva">Finalizar reserva</button>
              <button v-else type="button" class="btn-secondary" :disabled="quitarFinalizadoLoading" @click="quitarFinalizado">Quitar finalizado</button>
            </div>
          </section>

          <!-- Staff: who it is for -->
          <section v-if="isStaff" class="order-2 p-5 bg-white rounded-2xl border border-gray-200 shadow-sm">
            <div class="flex gap-3 justify-between items-center">
              <h2 class="text-lg font-bold text-gray-900">Información del Cliente</h2>
              <button type="button" class="inline-flex gap-1.5 items-center px-3 -mr-3 text-sm font-semibold rounded-lg text-primary-700 shrink-0 min-h-[44px] hover:bg-primary-50" @click="dialog = 'client'">Cambiar<span class="sr-only"> cliente</span></button>
            </div>
            <p v-if="isImported(event)" class="text-gray-700">Viene de Google Calendar. Sus datos están en la descripción.</p>
            <dl v-else class="space-y-2">
              <div><dt class="text-sm text-gray-600">Nombre</dt><dd class="font-semibold text-gray-900 break-words">{{ bookingLabel(event) }}</dd></div>
              <div><dt class="text-sm text-gray-600">Correo</dt><dd class="font-semibold text-gray-900 break-all">{{ event.user?.email || 'Sin correo' }}</dd></div>
              <div><dt class="text-sm text-gray-600">Teléfono</dt><dd class="font-semibold text-gray-900">{{ event.user?.phone || 'Sin teléfono' }}</dd></div>
            </dl>
            <ClientLink v-if="event.needs_account && !isClosed(event)" :booking="event" />
          </section>

          <EventExpenses v-if="isAdmin(authStore.user)" :booking="event" class="order-2" />

        <!-- Share Confirmation Card -->
        <div
          v-if="!isStaff && ['apartado','liquidado','liquidado_entregado','entregado','finalizado'].includes(event.status)"
          class="order-4"
        >
          <div class="p-5 bg-gradient-to-br from-accent-900 to-black rounded-2xl shadow-lg border border-accent-700/40">
            <div class="flex gap-4 justify-between items-start mb-4">
              <div>
                <h2 class="mb-1 text-lg font-bold text-white">Invita a tu fiesta</h2>
                <p class="text-sm text-accent-200">Crea una tarjeta con tu fecha y compártela.</p>
              </div>
              <TpMark class="h-12 text-white shrink-0" />
            </div>

            <!-- Card preview -->
            <div v-if="confirmCardUrl" class="mb-4">
              <img :src="confirmCardUrl" alt="Tarjeta de reservación" class="w-full max-w-xs mx-auto rounded-xl shadow-md" />
              <div class="flex justify-center mt-2">
                <button
                  @click="loadConfirmCard"
                  :disabled="loadingConfirmCard"
                  class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-accent-200 text-xs font-medium transition disabled:opacity-50"
                >
                  <svg :class="['h-3.5 w-3.5', loadingConfirmCard && 'animate-spin']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                  </svg>
                  {{ loadingConfirmCard ? 'Generando...' : 'Nueva frase' }}
                </button>
              </div>
            </div>
            <div v-else-if="loadingConfirmCard" class="flex justify-center py-6">
              <svg class="animate-spin h-6 w-6 text-accent-300" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
            </div>

            <!-- Generate button (before card loads) -->
            <button
              v-if="!confirmCardUrl && !loadingConfirmCard"
              @click="loadConfirmCard"
              class="btn-primary"
            >
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              Crear tarjeta
            </button>

            <!-- Share buttons (after card loads) -->
            <div v-if="confirmCardUrl" class="flex flex-col gap-2">

              <!-- Native share (mobile: opens Instagram / Facebook / WhatsApp sheet) -->
              <button
                v-if="canNativeShare"
                @click="nativeShareCard(confirmCardApiUrl, '¡Reservé Terraza Pineda para el ' + formatEventDate(event.start_datetime) + '! 🎉')"
                class="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-primary-600 text-white text-sm font-bold shadow transition hover:bg-primary-700"
              >
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
                Compartir imagen
              </button>

              <div class="flex gap-2">
                <!-- WhatsApp — includes image URL so WhatsApp renders a preview -->
                <a
                  :href="`https://wa.me/?text=${encodeURIComponent('¡Reservé Terraza Pineda para el ' + formatEventDate(event.start_datetime) + '! 🎉\n' + confirmCardUrl.split('?')[0])}`"
                  target="_blank" rel="noopener"
                  class="flex flex-1 items-center justify-center gap-1.5 py-2 rounded-lg bg-[#25D366] hover:bg-[#1ebe5a] text-white text-sm font-semibold transition"
                >
                  <svg class="h-4 w-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.374 0 0 5.374 0 12c0 2.117.547 4.103 1.504 5.829L.057 23.882l6.233-1.635A11.934 11.934 0 0012 24c6.626 0 12-5.374 12-12 0-6.627-5.374-12-12-12zm0 21.818a9.818 9.818 0 01-4.999-1.369l-.358-.213-3.706.973.989-3.611-.234-.371A9.818 9.818 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182c5.43 0 9.818 4.389 9.818 9.818 0 5.43-4.389 9.818-9.818 9.818z"/></svg>
                  WhatsApp
                </a>

                <!-- Copy link (works everywhere: Facebook, Instagram bio, etc.) -->
                <button
                  @click="copyCardLink(confirmCardUrl)"
                  class="flex flex-1 items-center justify-center gap-1.5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1565d8] text-white text-sm font-semibold transition"
                >
                  <svg class="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                  Copiar
                </button>

                <!-- Download -->
                <button
                  @click="downloadCard(confirmCardApiUrl, 'terraza-pineda-reserva.png')"
                  class="flex flex-1 items-center justify-center gap-1.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition"
                >
                  <svg class="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                  Guardar
                </button>
              </div>

              <!-- Tips by platform -->
              <div class="text-xs text-accent-300 text-center pt-1 space-y-0.5">
                <p v-if="canNativeShare">📲 "Compartir imagen" abre Instagram, Facebook y más desde tu cel.</p>
                <p v-else>📲 En tu cel: usa "Compartir imagen" para subir directo a Instagram o Facebook.</p>
                <p>📋 "Copiar" → pega el enlace en Facebook, WhatsApp o donde quieras.</p>
              </div>
            </div>
          </div>
        </div><!-- /Share Confirmation Card -->


          <!-- Change, cancel and rules -->
          <section v-if="!isLocked" class="order-5 p-5 bg-white rounded-2xl border border-gray-200 shadow-sm">
            <h2 class="mb-3 text-lg font-bold text-gray-900">Cambios y cancelación</h2>
            <p v-if="!canChangeDate" class="mb-3 text-gray-700">
              {{ event.date_changes_count ? 'Ya usaste tu cambio de fecha.' : `La fecha se cambia con al menos ${dateChangeNoticeDays} días de anticipación.` }}
              Si necesitas ayuda,
              <a :href="whatsappLink(WHATSAPP_PHONE, `Hola, necesito ayuda con mi evento del ${eventDay(event, 'numeric')}.`)" target="_blank" rel="noopener" class="font-semibold underline text-primary-700">escríbenos</a>.
            </p>
            <div class="grid gap-3">
              <button v-if="canChangeDate" type="button" class="btn-secondary" @click="dialog = 'date'">Cambiar fecha</button>
              <button type="button" class="text-red-700 bg-white border-red-300 btn hover:bg-red-50" @click="dialog = 'cancel'">Cancelar reserva</button>
            </div>
            <details class="mt-3 group">
              <summary class="flex justify-between items-center font-semibold cursor-pointer text-primary-700 min-h-[44px]">
                Ver la política<i class="text-sm transition-transform fa-solid fa-chevron-down group-open:rotate-180" aria-hidden="true"></i>
              </summary>
            <div class="mt-2 space-y-3 text-sm text-gray-700">
              <div class="flex gap-2 items-start">
                <i aria-hidden="true" class="mt-0.5 flex-shrink-0 text-gray-400 fa-solid fa-coins"></i>
                <p><span class="font-semibold text-gray-700">Anticipo de reserva:</span> se requiere un anticipo de <span class="font-semibold text-gray-900">${{ minimumDeposit.toLocaleString() }} MXN</span> para apartar la fecha. Este monto no es reembolsable salvo las excepciones descritas a continuación.</p>
              </div>
              <div class="flex gap-2 items-start">
                <i aria-hidden="true" class="mt-0.5 flex-shrink-0 text-gray-400 fa-solid fa-triangle-exclamation"></i>
                <p><span class="font-semibold text-gray-700">Pago total:</span> el monto total del evento debe quedar <span class="font-semibold text-gray-900">liquidado antes del inicio del evento</span>. No se entrega el lugar si no está pagado por completo.</p>
              </div>
              <div class="flex gap-2 items-start">
                <i aria-hidden="true" class="mt-0.5 flex-shrink-0 text-gray-400 fa-solid fa-circle-check"></i>
                <p><span class="font-semibold text-gray-700">Más de {{ cancellationRefundThresholdDays }} días de anticipación:</span> se devuelve el {{ cancellationRefundPercent }}% del anticipo. El resto se retiene por gastos administrativos.</p>
              </div>
              <div class="flex gap-2 items-start">
                <i aria-hidden="true" class="mt-0.5 flex-shrink-0 text-gray-400 fa-solid fa-circle-xmark"></i>
                <p><span class="font-semibold text-gray-700">{{ cancellationRefundThresholdDays }} días o menos:</span> el anticipo no es reembolsable bajo ninguna circunstancia.</p>
              </div>
              <div class="flex gap-2 items-start">
                <i aria-hidden="true" class="mt-0.5 flex-shrink-0 text-gray-400 fa-solid fa-calendar-days"></i>
                <p><span class="font-semibold text-gray-700">Cambios de fecha:</span> con al menos {{ dateChangeNoticeDays }} días de anticipación, sujeto a disponibilidad. Solo se permite un cambio por evento.</p>
              </div>
              <div class="flex gap-2 items-start">
                <i aria-hidden="true" class="mt-0.5 flex-shrink-0 text-gray-400 fa-solid fa-credit-card"></i>
                <p><span class="font-semibold text-gray-700">Comisiones de plataformas de pago:</span> las comisiones e importes adicionales cobrados por plataformas externas (MercadoPago, Stripe, transferencia bancaria, etc.) <span class="font-semibold text-gray-900">no están incluidos en el costo total de la reserva</span> y corren por cuenta del cliente.</p>
              </div>
            </div>
              <router-link to="/reglamento" class="inline-flex items-center font-semibold underline min-h-[44px] text-primary-700">Ver reglamento completo</router-link>
            </details>
          </section>
        </div>
      </div>

        <!-- Staff Card -->
        <div v-if="event.staff" class="flex gap-3 items-center p-3 mt-4 bg-white rounded-2xl border border-primary-100 shadow sm:p-4 md:flex-row">
          <img :src="event.staff.profile?.image || 'https://ui-avatars.com/api/?name=' + (event.staff.first_name || '') + '+' + (event.staff.last_name || '') + '&background=0D8ABC&color=fff'" alt="Staff profile" class="object-cover flex-shrink-0 w-12 h-12 rounded-full border-2 border-primary-200 sm:w-16 sm:h-16" />
          <div class="flex-1 min-w-0">
            <div class="mb-0.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">¿Quién te atendió?</div>
            <div class="text-sm font-bold text-gray-900 sm:text-base">{{ event.staff.first_name }} {{ event.staff.last_name }}</div>
            <div class="text-xs text-gray-600 truncate">{{ event.staff.email }}</div>
            <div v-if="event.staff.phone" class="mt-1">
              <a :href="'tel:' + event.staff.phone" class="inline-flex gap-1 items-center font-semibold text-primary-600 hover:underline">
                <i aria-hidden="true" class="fa-solid fa-phone"></i>
                {{ event.staff.phone }}
              </a>
          </div>
        </div>
      </div>

      <!-- Activity Logs Section for Staff -->
      <div v-if="isStaff" class="mt-4 mb-4">
        <div class="overflow-hidden bg-white rounded-2xl border border-gray-200 shadow-sm">
          <!-- Header -->
          <div class="px-5 py-4 border-b border-gray-100 bg-gray-50/60">
            <div class="flex justify-between items-center">
              <div>
                <h2 class="text-sm font-bold text-gray-700">Registro de Actividad</h2>
                <p class="text-xs text-gray-500">{{ plural(logsData?.length || 0, 'movimiento', 'movimientos') }}</p>
              </div>
              <button
                @click="refetchLogs()"
                :disabled="logsLoading"
                class="px-4 text-sm btn-secondary"
              >
                <i aria-hidden="true" class="fa-solid fa-rotate-right" :class="logsLoading ? 'animate-spin' : ''"></i>
                Actualizar
              </button>
            </div>
          </div>

          <!-- Content -->
          <div class="px-3 py-4">
            <!-- Loading state -->
            <div v-if="logsLoading" class="flex justify-center items-center gap-2 py-8">
              <div class="w-4 h-4 rounded-full border-2 border-primary-500 animate-spin border-t-transparent"></div>
              <span class="text-sm text-gray-500">Cargando historial...</span>
            </div>

            <!-- Error state -->
            <div v-else-if="logsError" class="flex flex-col items-center gap-2 py-8 text-center">
              <i aria-hidden="true" class="text-red-400 fa-solid fa-triangle-exclamation"></i>
              <p class="text-sm font-medium text-red-600">Error cargando logs</p>
            </div>

            <!-- Logs Timeline -->
            <div v-else-if="logsData && logsData.length > 0" class="relative">
              <!-- Vertical guide line -->
              <div class="absolute left-[15px] top-0 bottom-0 w-px bg-gray-100"></div>

              <div class="space-y-2">
                <div v-for="log in logsData" :key="log.id" class="flex gap-3">
                  <!-- Icon dot -->
                  <div class="relative z-10 flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full border border-white shadow-sm"
                    :class="getLogActionClass(log.action)">
                    <i aria-hidden="true" class="text-xs" :class="getLogIcon(log.action)"></i>
                  </div>

                  <!-- Card -->
                  <div class="flex-1 min-w-0 rounded-xl border border-gray-100 bg-gray-50/50 px-3 py-2.5 sm:px-4 sm:py-3">
                    <!-- Description -->
                    <p class="text-xs sm:text-sm font-semibold leading-snug text-gray-800">{{ log.description }}</p>

                    <!-- Meta: user + timestamp -->
                    <div class="flex flex-wrap gap-x-2 items-center mt-1">
                      <span v-if="log.user_name" class="text-xs sm:text-xs text-gray-500 truncate max-w-[160px]">
                        <i aria-hidden="true" class="fa-solid fa-user text-xs mr-0.5"></i>{{ log.user_name }}
                      </span>
                      <span class="text-xs sm:text-xs text-gray-500 tabular-nums">
                        <i aria-hidden="true" class="fa-regular fa-calendar text-xs mr-0.5"></i>{{ formatLogDate(log.timestamp) }}
                      </span>
                    </div>

                    <!-- Status change -->
                    <div v-if="log.old_status && log.new_status && log.old_status !== log.new_status" class="mt-1.5">
                      <span class="inline-flex items-center gap-1 px-2 py-0.5 text-xs sm:text-xs font-semibold rounded-full"
                        :class="getLogActionClass(log.action)">
                        {{ formatStatus(log.old_status) }}
                        <i aria-hidden="true" class="fa-solid fa-arrow-right text-[8px]"></i>
                        {{ formatStatus(log.new_status) }}
                      </span>
                    </div>

                    <!-- Changes list -->
                    <ul v-if="log.metadata && log.metadata.changes" class="mt-2 space-y-1 pl-1">
                      <li v-for="change in log.metadata.changes" :key="change"
                        class="flex items-start gap-1.5 text-xs sm:text-xs text-gray-500">
                        <span class="flex-shrink-0 text-emerald-400 mt-px">•</span>
                        <span class="break-all">{{ change }}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <!-- Empty state -->
            <div v-else class="flex flex-col items-center gap-2 py-8 text-center">
              <i aria-hidden="true" class="text-gray-300 text-xl fa-solid fa-clock-rotate-left"></i>
              <p class="text-xs text-gray-500">Sin registros de actividad</p>
            </div>
          </div>
        </div>
      </div>

      <DeleteEvent v-if="isAdmin(authStore.user)" :booking="event" :payments="allPayments" />

      <OptionsDialog v-if="dialog === 'package'" title="Cambiar paquete" url="/api/bookings/packages/?limit=100" :current="event.package?.id" :save="id => update({ package_id: id })" @close="dialog = ''" @saved="saved('Paquete cambiado.')" />
      <OptionsDialog v-if="dialog === 'extras'" title="Extras" url="/api/bookings/extras/?limit=100" :current="extras.map(e => e.id)" :save="ids => update({ extra_service_ids: ids })" @close="dialog = ''" @saved="saved('Extras guardados.')" />
      <LineItemDialog v-if="dialog === 'charge'" title="Agregar cargo" example="hora extra" :save="({ description, amount }) => api.post(`${bookingUrl}add_custom_charge/`, { description, price: amount })" @close="dialog = ''" @saved="saved('Cargo agregado.')" />
      <LineItemDialog v-if="dialog === 'discount'" title="Agregar descuento" example="promoción de enero" :save="data => api.post(`${bookingUrl}add_discount/`, data)" @close="dialog = ''" @saved="saved('Descuento agregado.')" />
      <TextDialog v-if="dialog === 'coupon'" title="Usar un cupón" label="Código del cupón" action="Aplicar" :save="code => api.post(`${bookingUrl}apply_coupon/`, { code })" @close="dialog = ''" @saved="saved('Cupón aplicado.')" />
      <ClientDialog v-if="dialog === 'client'" :save="id => update({ user_id: id })" @close="dialog = ''" @saved="saved('Cliente cambiado.')" />
      <DateDialog v-if="dialog === 'date'" :booking="event" :staff="!!isStaff" :save="update" @close="dialog = ''" @saved="saved('Fecha cambiada.')" />
      <TextDialog v-if="dialog === 'reject'" title="Rechazar solicitud" label="Motivo (el cliente lo ve en su reserva)" action="Rechazar" long danger :save="reason => api.post('/api/dashboard/dashboard/reject_booking/', { booking_id: event.id, reason })" @close="dialog = ''" @saved="saved('Solicitud rechazada.')" />
      <TextDialog v-if="dialog === 'cancel'" title="Cancelar reserva" :label="isStaff ? 'Motivo' : '¿Por qué cancelas?'" action="Sí, cancelar" long danger :save="reason => update({ status: 'cancelado', cancellation_reason: reason })" @close="dialog = ''" @saved="saved('Reserva cancelada.')">
        <p class="text-gray-900">No se puede deshacer.<template v-if="Number(event.advance_paid)"> {{ refundRule }}</template></p>
      </TextDialog>
    </div>
    
    <!-- Error state -->
    <div v-else-if="error" class="py-8 text-center">
      <div class="flex justify-center items-center mx-auto mb-4 w-16 h-16 bg-red-100 rounded-full">
        <i aria-hidden="true" class="text-xl text-red-500 fa-solid fa-exclamation-triangle"></i>
      </div>
      <h1 class="mb-2 text-lg font-semibold text-gray-900">No pudimos cargar este evento</h1>
      <p class="mb-4 text-gray-700">Revisa tu conexión e intenta de nuevo.</p>
      <button type="button" class="mr-3 btn-primary" @click="refetch()">Intentar de nuevo</button>
      <router-link :to="isStaff ? '/reservas' : '/mis-reservas'" class="btn-secondary">
        Volver
      </router-link>
    </div>
    

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import api, { getMyDevices, controlMyDevice, getMyDeviceStatus } from '@/services/api'
import SmartHomeControls from '@/components/SmartHomeControls.vue'
import { useQuery } from '@tanstack/vue-query'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth'
import { useVenueConfigStore, formatTimeAmPm } from '@/stores/venueConfig'
import PushOptIn from '@/components/PushOptIn.vue'
import ClientLink from '@/components/ClientLink.vue'
import DeleteEvent from '@/components/admin/DeleteEvent.vue'
import AmountField from '@/components/event/AmountField.vue'
import BankDetails from '@/components/event/BankDetails.vue'
import ClientDialog from '@/components/event/ClientDialog.vue'
import DateDialog from '@/components/event/DateDialog.vue'
import TpLoader from '@/components/TpLoader.vue'
import TpMark from '@/components/TpMark.vue'
import EventExpenses from '@/components/event/EventExpenses.vue'
import EventHeader from '@/components/event/EventHeader.vue'
import EventSteps from '@/components/event/EventSteps.vue'
import FeeLines from '@/components/event/FeeLines.vue'
import LineItemDialog from '@/components/event/LineItemDialog.vue'
import OptionsDialog from '@/components/event/OptionsDialog.vue'
import PaymentHistory from '@/components/event/PaymentHistory.vue'
import PillChoice from '@/components/event/PillChoice.vue'
import TextDialog from '@/components/event/TextDialog.vue'
import { amountDue, bookingLabel, daysUntil, depositToReserve, eventDay, isClosed, isImported } from '@/utils/bookings'
import { WHATSAPP_PHONE, whatsappLink } from '@/utils/contact'
import { isAdmin } from '@/utils/roles'
import { formatMoney } from '@/utils/money'
import { plural } from '@/utils/text'

const route = useRoute()
const toast = useToast()
const authStore = useAuthStore()
const venueConfigStore = useVenueConfigStore()
venueConfigStore.fetchConfig()
// Bookings freeze the deposit minimum that applied when they were created — use that,
// not the live (possibly since-changed) venue config. Fall back to the live value only
// for legacy bookings that predate the frozen field.
const minimumDeposit = computed(() => {
  const frozen = parseFloat(event.value?.minimum_deposit)
  return frozen > 0 ? frozen : venueConfigStore.minimumDeposit
})
// Date-change and cancellation rules are about what's allowed right now, so these
// always read the live policy rather than a per-booking snapshot.
const dateChangeNoticeDays = computed(() => venueConfigStore.dateChangeNoticeDays)
const cancellationRefundThresholdDays = computed(() => venueConfigStore.cancellationRefundThresholdDays)
const cancellationRefundPercent = computed(() => venueConfigStore.cancellationRefundPercent)

// Determine if the user is a staff member
const isStaff = computed(() => {
  return authStore.user?.is_staff
})

const entregadoLoading = ref(false)
const finalizarLoading = ref(false)
const quitarFinalizadoLoading = ref(false)
const editingHoraEntrega = ref(false)
const horaEntregaInput = ref('')
const horaEntregaLoading = ref(false)

const saveHoraEntrega = async () => {
  if (!event.value) return
  horaEntregaLoading.value = true
  try {
    await update({ hora_entrega: horaEntregaInput.value || null })
    await reload()
    editingHoraEntrega.value = false
    toast.success('Hora de llegada guardada')
  } catch {
    toast.error('Error al guardar la hora')
  } finally {
    horaEntregaLoading.value = false
  }
}

const toggleEntregado = async () => {
  if (!event.value) return
  entregadoLoading.value = true
  try {
    const res = await api.post(`/api/bookings/bookings/${event.value.id}/marcar_entregado/`)
    await reload()
    toast.success(res.data.is_entregado ? 'Marcado como entregado' : 'Entrega removida')
  } catch {
    toast.error('Error al actualizar el estado de entrega')
  } finally {
    entregadoLoading.value = false
  }
}

const finalizarReserva = async () => {
  if (!event.value) return
  finalizarLoading.value = true
  try {
    await api.post(`/api/bookings/bookings/${event.value.id}/finalizar/`)
    await reload()
    toast.success('Reserva finalizada')
  } catch {
    toast.error('Error al finalizar la reserva')
  } finally {
    finalizarLoading.value = false
  }
}

const quitarFinalizado = async () => {
  if (!event.value) return
  quitarFinalizadoLoading.value = true
  try {
    await api.post(`/api/bookings/bookings/${event.value.id}/quitar_finalizado/`)
    await reload()
    toast.success('Finalización removida')
  } catch {
    toast.error('Error al quitar el finalizado')
  } finally {
    quitarFinalizadoLoading.value = false
  }
}

// Package price locked at booking time; falls back to live price for legacy bookings
const packageBookedPrice = computed(() => {
  if (!event.value) return 0
  const lineItem = (event.value.line_items || []).find(i => i.item_type === 'package')
  return parseFloat(lineItem?.unit_price ?? event.value.package?.price ?? 0)
})

const bookingId = route.params.id // the page is created again for another event (see App.vue)
const bookingUrl = `/api/bookings/bookings/${bookingId}/`
const update = (data) => api.patch(bookingUrl, data)

const { data: event, isLoading: loading, error, refetch } = useQuery({
  queryKey: ['event', bookingId],
  queryFn: async () => (await api.get(bookingUrl)).data,
  retry: 1,
  retryDelay: 1000,
})

// The extras, with the price they had when the event was booked
const extras = computed(() => {
  const booked = Object.fromEntries(lineItems('extra_service').map(i => [i.description, i.unit_price]))
  return (event.value?.extra_services || []).map(e => ({ ...e, bookedPrice: booked[e.name] ?? e.price }))
})

function lineItems(type) {
  return (event.value?.line_items || []).filter(i => i.item_type === type)
}

// Everything on the bill after the package. "remove" is there when this person can take it off
const lines = computed(() => [
  ...extras.value.map(e => ({
    key: `extra-${e.id}`, name: e.name, amount: Number(e.bookedPrice),
    remove: !isLocked.value && (() => update({ extra_service_ids: extras.value.filter(x => x.id !== e.id).map(x => x.id) })),
  })),
  ...lineItems('other').map(i => ({ key: i.id, name: i.description, amount: Number(i.unit_price), remove: isStaff.value && (() => api.delete(`${bookingUrl}remove_custom_charge/${i.id}/`)) })),
  ...lineItems('discount').map(i => ({ key: i.id, name: i.description, amount: -Math.abs(i.unit_price), remove: isStaff.value && (() => api.delete(`${bookingUrl}remove_discount/${i.id}/`)) })),
])
const lineToRemove = ref(null) // the key of the one waiting for a "yes"
const removingLine = ref(false)

async function removeLine(line) {
  removingLine.value = true
  try {
    await line.remove()
    toast.success(`Se quitó ${line.name}.`)
    await reload()
  } catch (e) {
    toast.error(e.response?.data?.detail || 'No se pudo quitar. Intenta de nuevo.')
  } finally {
    removingLine.value = false
    if (lineToRemove.value === line.key) lineToRemove.value = null // unless they already chose another one
  }
}

const dialog = ref('') // the name of the open one

async function saved(message) {
  dialog.value = ''
  toast.success(message)
  await reload()
}

const daysUntilEvent = computed(() => event.value ? daysUntil(event.value) : 0)

const canChangeDate = computed(() =>
  isStaff.value || (event.value.date_changes_count === 0 && daysUntilEvent.value >= dateChangeNoticeDays.value))

// "HH:MM" when the client arrives: normally, when the event starts
const arrivalTime = computed(() => (event.value.hora_entrega || event.value.start_datetime.slice(11)).slice(0, 5))
const clock = formatTimeAmPm

const remainingAmount = computed(() => event.value ? amountDue(event.value) : 0)
const refundRule = computed(() => daysUntilEvent.value > cancellationRefundThresholdDays.value
  ? `Se devuelve el ${cancellationRefundPercent.value}% del anticipo; el resto cubre gastos administrativos.`
  : `Faltan ${cancellationRefundThresholdDays.value} días o menos para el evento, así que el anticipo no se devuelve.`)

// A client's first payment has to cover the deposit that reserves the date; staff record whatever they received
const minimumPayment = computed(() =>
  isStaff.value || parseFloat(event.value?.advance_paid) > 0 ? 0 : Math.min(minimumDeposit.value, remainingAmount.value))
const toReserve = computed(() => depositToReserve(event.value, minimumDeposit.value))
const canPay = computed(() =>
  remainingAmount.value > 0 &&
  ['aceptacion', 'apartado', 'liquidado', 'liquidado_entregado', 'entregado'].includes(event.value.status))

async function goToPay() {
  if (isStaff.value) selectedPaymentMethod.value = 'cash'
  await nextTick()
  goTo('pagar')
}

function goTo(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' })
}

// Fetch orders dynamically when event is loaded
const {
  data: ordersData,
  isLoading: ordersLoading,
  refetch: refetchOrders
} = useQuery({
  queryKey: ['orders', bookingId],
  enabled: computed(() => !!event.value?.id),
  queryFn: async () => {
    if (!event.value?.id) return []
    const res = await api.get(`/api/store/orders/?booking_id=${event.value.id}`)
    // Support both .results and array
    return res.data.results || res.data
  }
})

// After any change: the event, its payments and, for staff, the activity log
const reload = () => Promise.all([refetch(), refetchOrders(), isStaff.value && refetchLogs()])

const mpPaymentType = ref('card')    // 'card' | 'cash'

const MP_RATES = { instant: 0.0349, cash: 0.0379 }

// Gross-up for MP: charge = (booking_amount + 4×IVA) / (1 − rate×IVA)
// ensures net after MP fee = booking_amount
const mpTotalCharge = computed(() => {
  const amt = parseFloat(paymentAmount.value) || 0
  const rate = mpPaymentType.value === 'cash' ? MP_RATES.cash : MP_RATES.instant
  const effectiveRate = rate * 1.16
  const effectiveFixed = 4 * 1.16
  return Math.ceil((amt + effectiveFixed) / (1 - effectiveRate) * 100) / 100
})

const mpCommission = computed(() => {
  return Math.round((mpTotalCharge.value - (parseFloat(paymentAmount.value) || 0)) * 100) / 100
})

// Actual Stripe rate for this account: 4.1% + $3.00 pre-IVA, IVA 16% on the fee
// Gross-up: charge = (booking + fixed×IVA) / (1 − rate×IVA)
const stripeTotalCharge = computed(() => {
  const amt = parseFloat(paymentAmount.value) || 0
  const effectiveRate = 0.041 * 1.16
  const effectiveFixed = 3 * 1.16
  return Math.ceil((amt + effectiveFixed) / (1 - effectiveRate) * 100) / 100
})

const stripeCommission = computed(() => {
  return Math.round((stripeTotalCharge.value - (parseFloat(paymentAmount.value) || 0)) * 100) / 100
})

const allPayments = computed(() => {
  if (!ordersData.value) return []
  return ordersData.value.flatMap(o => o.payments || [])
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
})

const isLocked = computed(() => {
  const alwaysLocked = ['cancelado', 'rechazado']
  const userLocked = ['finalizado']
  return alwaysLocked.includes(event.value?.status) ||
    (!isStaff.value && userLocked.includes(event.value?.status))
})

const openTimeEdit = () => {
  // The backend returns venue time ("2027-01-16T10:00:00-06:00") and saveTimeEdit sends it back as such
  editStartTime.value = event.value?.start_datetime?.slice(11, 16) || ''
  editEndTime.value = event.value?.end_datetime?.slice(11, 16) || ''
  editingTimes.value = true
}

const saveTimeEdit = async () => {
  savingTimes.value = true
  try {
    const datePart = event.value.start_datetime
      ? event.value.start_datetime.slice(0, 10)
      : new Date().toISOString().split('T')[0]
    // End date = same day, unless end time <= start time (overnight → next day)
    let endDatePart = datePart
    if (editEndTime.value && editStartTime.value && editEndTime.value <= editStartTime.value) {
      const [y, m, d] = datePart.split('-').map(Number)
      const next = new Date(y, m - 1, d + 1)
      endDatePart = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`
    }
    await update({
      start_datetime: `${datePart}T${editStartTime.value}:00`,
      end_datetime: `${endDatePart}T${editEndTime.value}:00`,
    })
    await reload()
    editingTimes.value = false
  } catch (e) {
    toast.error(e.response?.status === 400 ? 'Ese horario no está disponible.' : 'No se pudo guardar el horario. Intenta de nuevo.')
  } finally {
    savingTimes.value = false
  }
}

onMounted(() => {
  // Poll for Stripe webhook to land after returning from checkout.
  // Stripe appends ?session_id=cs_... to the success_url; some configs use ?stripe=1.
  if (route.query.session_id || route.query.stripe) {
    let tries = 0
    let prevDue = null
    const pollStripe = setInterval(async () => {
      const result = await refetchOrders()
      const order = result.data?.[0] ?? null
      const due = order ? parseFloat(order.amount_due) : null
      if (prevDue === null) {
        prevDue = due
      } else if (due !== null && (due < prevDue || order?.status === 'paid')) {
        clearInterval(pollStripe)
        return
      }
      if (++tries >= 8) clearInterval(pollStripe)
    }, 2000)
  }
})

const uploadedFile = ref(null)
const fileInput = ref(null)
const isSubmittingTransfer = ref(false)

const isPaying = ref(false)

const paymentAmount = ref('')
const canSendPayment = computed(() => Number(paymentAmount.value) > 0 && Number(paymentAmount.value) >= minimumPayment.value)
// Smart home lighting controls — same rule as the API: the day of the event in the venue's
// time zone or, if the event runs past midnight, until it ends
function isHappening({ start_datetime, end_datetime }) {
  if (!start_datetime) return false
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' })
  const now = Date.now()
  return start_datetime.slice(0, 10) === today ||
    (Date.parse(start_datetime) <= now && now <= Date.parse(end_datetime))
}

const smartDevices = ref([])
const showSmartHomeControls = computed(() => {
  return !!event.value &&
    isHappening(event.value) &&
    ['aceptacion', 'apartado', 'liquidado', 'liquidado_entregado', 'entregado'].includes(event.value.status)
})

async function fetchSmartDevices() {
  if (!event.value?.venue?.id) return
  try {
    const res = await getMyDevices()
    const devices = Array.isArray(res.data) ? res.data : (res.data.results || [])
    smartDevices.value = devices.filter((d) => d.venue === event.value.venue.id)
  } catch (e) {
    smartDevices.value = []
  }
}

watch(showSmartHomeControls, (shouldShow) => {
  if (shouldShow) fetchSmartDevices()
}, { immediate: true })

const mpPreferenceId = ref(null)
const mpPublicKey = import.meta.env.VITE_MERCADOPAGO_PUBLIC_KEY
let walletBrickController = null

function mpWait(ms) {
  return new Promise(r => setTimeout(r, ms))
}

async function waitForMpSDK(maxMs = 8000) {
  let elapsed = 0
  while (!window.MercadoPago && elapsed < maxMs) {
    await mpWait(200)
    elapsed += 200
  }
  return !!window.MercadoPago
}

watch(mpPreferenceId, async (newId) => {
  if (walletBrickController) {
    try { walletBrickController.unmount() } catch {}
    walletBrickController = null
  }
  if (!newId) return

  const ready = await waitForMpSDK()
  if (!ready) { console.error('[MP] SDK not loaded'); return }

  // Poll until the container div is in the real DOM
  let container = null
  for (let i = 0; i < 60; i++) {
    container = document.getElementById('walletBrick_container')
    if (container) break
    await mpWait(50)
  }
  if (!container) { console.error('[MP] container not found'); return }

  await mpWait(150)

  try {
    const mp = new window.MercadoPago(mpPublicKey)
    const bricksBuilder = mp.bricks()
    walletBrickController = await bricksBuilder.create('wallet', 'walletBrick_container', {
      initialization: { preferenceId: newId }
    })
  } catch (err) {
    console.error('[MP] brick creation failed:', err)
  }
})

function resetMpBrick() {
  if (walletBrickController) {
    try { walletBrickController.unmount() } catch {}
    walletBrickController = null
  }
  mpPreferenceId.value = null
}

// MercadoPago's button is made for one amount
watch(paymentAmount, () => resetMpBrick())

async function pagar(amount = paymentAmount.value) {
  isPaying.value = true
  try {
    const maxAmount = remainingAmount.value
    // Use the passed amount, but clamp to max
    const amountToPay = Math.min(parseFloat(amount) || 0, maxAmount)
    
    if (amountToPay <= 0) {
      toast.error('No hay monto pendiente por pagar')
      return
    }

    const res = await api.post('/api/store/orders/create_and_initiate/', {
      booking_id: event.value.id,
      amount: amountToPay,
      gateway: 'stripe'
    })
    
    if (res.data.payment_url) {
      window.location.href = res.data.payment_url
    } else {
      toast.error('No se pudo iniciar el pago')
    }
  } catch (e) {
    console.error('Error al iniciar pago:', e)
    toast.error('Error al iniciar el pago')
  } finally {
    isPaying.value = false
  }
}

async function pagarMercadoPago(amount = paymentAmount.value) {
  isPaying.value = true
  try {
    const amountToPay = Math.min(parseFloat(amount) || 0, remainingAmount.value)

    if (amountToPay <= 0) {
      toast.error('No hay monto pendiente por pagar')
      return
    }

    const res = await api.post('/api/store/orders/create_and_initiate/', {
      booking_id: event.value.id,
      amount: amountToPay,
      gateway: 'mercadopago',
      mp_release_time: 'instant',
      mp_payment_type: mpPaymentType.value,
    })

    if (res.data.preference_id) {
      mpPreferenceId.value = res.data.preference_id
    } else if (res.data.payment_url) {
      window.location.href = res.data.payment_url
    } else {
      toast.error('No se pudo iniciar el pago con MercadoPago')
    }
  } catch (e) {
    console.error('Error al iniciar pago con MercadoPago:', e)
    const msg = e.response?.data?.error || e.response?.data?.detail
    toast.error(msg || 'Error al iniciar el pago con MercadoPago')
  } finally {
    isPaying.value = false
  }
}

// Transfer payment functions
function handleFileUpload(event) {
  const file = event.target.files[0]
  if (!file) return

  // Only accept image files
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    toast.error('Solo se permiten archivos de imagen (PNG, JPG, JPEG, GIF, WebP)')
    return
  }

  // Check file size (10MB max)
  if (file.size > 10 * 1024 * 1024) {
    toast.error('El archivo es demasiado grande. Máximo 10MB')
    return
  }

  uploadedFile.value = file
}

function removeFile() {
  uploadedFile.value = null
  fileInput.value.value = '' // so the same photo can be chosen again
}

async function submitTransferPayment() {
  if (!uploadedFile.value) {
    toast.error('Elige la foto del comprobante.')
    return
  }

  if (!event.value?.id) {
    toast.error('No se pudo identificar la reserva')
    return
  }

  isSubmittingTransfer.value = true

  try {
    // Convert the file to base64
    const base64String = await fileToBase64(uploadedFile.value)
    
    const orderData = {
      booking_id: event.value.id,
      amount: parseFloat(transferAmount.value) || 0,
      gateway: 'transfer',
      payment_photo_base64: base64String // Send the base64 encoded image
    }

    const response = await api.post('/api/store/orders/create_and_initiate/', orderData)

    if (response.status >= 200 && response.status < 300) {
      toast.success(isStaff.value
        ? 'Transferencia registrada.'
        : '¡Comprobante enviado! Lo revisamos y te avisamos.'
      )
      
      // Reset form
      uploadedFile.value = null
      
      await reload()
    } else {
      throw new Error('Unexpected response status')
    }
  } catch (error) {
    console.error('Error submitting transfer payment:', error)
    toast.error(error.response?.data?.detail || 'No se pudo enviar. Intenta de nuevo.')
  } finally {
    isSubmittingTransfer.value = false
  }
}

const editingTimes = ref(false)
const editStartTime = ref('')
const editEndTime = ref('')
const savingTimes = ref(false)

const editingDescription = ref(false)
const editDescriptionValue = ref('')
const savingDescription = ref(false)

async function saveDescription() {
  savingDescription.value = true
  try {
    const wasGCal = event.value.description?.startsWith('[GCal]\n')
    await update({ description: wasGCal ? `[GCal]\n${editDescriptionValue.value}` : editDescriptionValue.value })
    await reload()
    editingDescription.value = false
  } catch (e) {
    toast.error('No se pudo guardar la descripción. Intenta de nuevo.')
  } finally {
    savingDescription.value = false
  }
}

const transferAmount = ref('')

// Clients start with the usual amount: the deposit first, and later everything that is left
watch([remainingAmount, minimumPayment], ([left, minimum]) => {
  const usual = isStaff.value ? '' : String(minimum || left || '')
  paymentAmount.value = usual
  transferAmount.value = usual
}, { immediate: true })

const isSubmitting = ref(false)

// Payment method selection
const selectedPaymentMethod = ref('')

const cashAmount = ref('')
const isRegisteringCash = ref(false)

async function registerCashPayment() {
  const amount = parseFloat(cashAmount.value)
  if (!amount || amount <= 0) {
    toast.error('Ingresa un monto válido.')
    return
  }
  isRegisteringCash.value = true
  try {
    await api.post('/api/store/orders/register_cash_payment/', {
      booking_id: event.value.id,
      amount
    })
    toast.success('Pago en efectivo registrado.')
    cashAmount.value = ''
    await reload()
  } catch (err) {
    toast.error(err?.response?.data?.detail || 'Error al registrar el pago.')
  } finally {
    isRegisteringCash.value = false
  }
}

// Review state
const rating = ref(0)
const reviewText = ref('')
const savingReview = ref(false)
const editingReview = ref(false)

// Fetch my review for this booking (returns null if none)
const { data: myReview, isLoading: reviewLoading, refetch: refetchReview } = useQuery({
  queryKey: ['myReview', bookingId],
  enabled: computed(() => !!event.value?.id),
  queryFn: async () => {
    if (!event.value?.id) return null
    try {
      const res = await api.get(`/api/bookings/reviews/me-by-booking/${event.value.id}/`)
      // Initialize form values from existing review
      if (res?.data) {
        rating.value = Number(res.data.rating || 0)
        reviewText.value = res.data.review || ''
      }
      return res.data
    } catch (e) {
      if (e?.response?.status === 404) {
        rating.value = 0
        reviewText.value = ''
        return null
      }
      throw e
    }
  },
  retry: false
})

function resetReviewForm() {
  if (myReview?.value) {
    rating.value = Number(myReview.value.rating || 0)
    reviewText.value = myReview.value.review || ''
  } else {
    rating.value = 0
    reviewText.value = ''
  }
}

async function saveReview() {
  if (!event.value?.id) return
  if (!rating.value) {
    toast.error('Selecciona una calificación')
    return
  }
  savingReview.value = true
  try {
    await api.put(`/api/bookings/reviews/me-by-booking/${event.value.id}/`, {
      rating: Number(rating.value),
      review: reviewText.value?.trim() || ''
    })
    toast.success('¡Gracias por tu reseña!')
    editingReview.value = false
    await refetchReview()
  } catch (e) {
    console.error('Error guardando reseña', e)
    toast.error('No se pudo guardar la reseña')
  } finally {
    savingReview.value = false
  }
}

// Helper function to convert file to base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = error => reject(error)
  })
}

// Function to generate default event summary when no description is provided
function cleanDescription(desc) {
  if (!desc) return desc
  if (desc.startsWith('[GCal]\n')) {
    return desc.split('\n').slice(1).join('\n').trim()
  }
  return desc
}

// Fetch logs for the booking
const { data: logsData, isLoading: logsLoading, error: logsError, refetch: refetchLogs } = useQuery({
  queryKey: ['logs', bookingId],
  enabled: computed(() => !!event.value?.id && isStaff.value),
  staleTime: 0,
  queryFn: async () => {
    if (!event.value?.id) return []
    const res = await api.get(`/api/logs/booking/by_booking/?booking_id=${event.value.id}`)
    return res.data.results || res.data
  }
})

// Helper functions for logs
const getLogActionClass = (action) => {
  switch (action) {
    case 'created':      return 'bg-green-100 text-green-700'
    case 'confirmed':    return 'bg-green-100 text-green-700'
    case 'updated':      return 'bg-blue-100 text-blue-700'
    case 'status_changed': return 'bg-yellow-100 text-yellow-700'
    case 'cancelled':    return 'bg-orange-100 text-orange-700'
    case 'rejected':     return 'bg-red-100 text-red-700'
    case 'deleted':      return 'bg-red-100 text-red-700'
    case 'payment_received': return 'bg-emerald-100 text-emerald-700'
    case 'admin_approved':   return 'bg-emerald-100 text-emerald-700'
    case 'admin_rejected':   return 'bg-red-100 text-red-700'
    case 'payment_deleted':  return 'bg-red-100 text-red-700'
    case 'reminder_sent': return 'bg-purple-100 text-purple-700'
    case 'review_requested': return 'bg-indigo-100 text-indigo-700'
    default:             return 'bg-gray-100 text-gray-700'
  }
}

const formatLogDate = (timestamp) => {
  if (!timestamp) return ''
  try {
    const date = new Date(timestamp)
    if (isNaN(date.getTime())) return ''
    return date.toLocaleDateString('es-ES', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (e) {
    return ''
  }
}

const getLogIcon = (action) => {
  const icons = {
    created:          'fa-solid fa-plus text-green-600',
    confirmed:        'fa-solid fa-check text-green-600',
    updated:          'fa-solid fa-pen text-blue-600',
    status_changed:   'fa-solid fa-arrows-rotate text-yellow-600',
    cancelled:        'fa-solid fa-ban text-orange-600',
    rejected:         'fa-solid fa-times text-red-600',
    deleted:          'fa-solid fa-trash text-red-600',
    payment_received: 'fa-solid fa-circle-dollar-to-slot text-emerald-600',
    admin_approved:   'fa-solid fa-user-check text-emerald-600',
    admin_rejected:   'fa-solid fa-user-xmark text-red-600',
    payment_deleted:  'fa-solid fa-trash text-red-600',
    reminder_sent:    'fa-solid fa-bell text-purple-600',
    review_requested: 'fa-solid fa-star text-indigo-600',
  }
  return icons[action] || 'fa-solid fa-circle text-gray-400'
}

const formatStatus = (status) => {
  if (!status) return ''
  return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const approveBooking = async () => {
  isSubmitting.value = true
  try {
    await api.post('/api/dashboard/dashboard/approve_booking/', { booking_id: bookingId })
    toast.success('Solicitud aprobada.')
    await reload()
  } catch (e) {
    toast.error(e.response?.data?.detail || 'No se pudo aprobar. Intenta de nuevo.')
  } finally {
    isSubmitting.value = false
  }
}

// ── Share Cards ──────────────────────────────────────────────────────────────
const confirmCardUrl = ref(null)   // media URL → used for <img> preview
const confirmCardApiUrl = ref(null) // API endpoint → used for blob fetch (guaranteed CORS)
const loadingConfirmCard = ref(false)
const reviewCardUrl = ref(null)
const reviewCardApiUrl = ref(null)
const loadingReviewCard = ref(false)

async function loadConfirmCard() {
  if (!event.value?.id) return
  loadingConfirmCard.value = true
  try {
    const res = await api.get(`/api/bookings/bookings/${event.value.id}/share-card/confirmation/`)
    confirmCardUrl.value = res.data.url + '?t=' + Date.now()
    // API image endpoint — goes through DRF so CORS headers are guaranteed
    confirmCardApiUrl.value = `/api/bookings/bookings/${event.value.id}/share-card/confirmation/image/?t=${Date.now()}`
  } catch (err) {
    toast.error('No se pudo generar la tarjeta de reservación.')
    console.error(err)
  } finally {
    loadingConfirmCard.value = false
  }
}

async function loadReviewCard() {
  if (!event.value?.id) return
  loadingReviewCard.value = true
  try {
    const res = await api.get(`/api/bookings/bookings/${event.value.id}/share-card/review/`)
    reviewCardUrl.value = res.data.url + '?t=' + Date.now()
    reviewCardApiUrl.value = `/api/bookings/bookings/${event.value.id}/share-card/review/image/?t=${Date.now()}`
  } catch (err) {
    toast.error('No se pudo generar la tarjeta de reseña.')
    console.error(err)
  } finally {
    loadingReviewCard.value = false
  }
}

function formatEventDate(datetime) {
  if (!datetime) return ''
  const d = new Date(datetime)
  return d.toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
}

// Properly detect if device supports native file sharing (mobile only)
const canNativeShare = (() => {
  if (typeof navigator === 'undefined' || !navigator.share) return false
  try {
    const f = new File([''], 'test.png', { type: 'image/png' })
    return !!(navigator.canShare && navigator.canShare({ files: [f] }))
  } catch {
    return false
  }
})()

async function _fetchImageBlob(apiUrl) {
  // Use the authenticated api service — goes through DRF, CORS guaranteed
  const res = await api.get(apiUrl, { responseType: 'blob' })
  return res.data
}

async function downloadCard(apiUrl, filename) {
  try {
    const blob = await _fetchImageBlob(apiUrl)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    URL.revokeObjectURL(a.href)
  } catch {
    // Fallback: open preview in new tab (user can long-press to save on mobile)
    window.open(apiUrl.split('?')[0], '_blank')
  }
}

function copyCardLink(url) {
  navigator.clipboard.writeText(url.split('?')[0]).then(() => {
    toast.success('¡Enlace copiado! Pégalo en Facebook, Instagram o donde quieras.')
  }).catch(() => {
    toast.error('No se pudo copiar el enlace.')
  })
}

async function nativeShareCard(url, text) {
  try {
    let shareData
    try {
      const blob = await _fetchImageBlob(url)
      const file = new File([blob], 'terraza-pineda.png', { type: 'image/png' })
      shareData = { files: [file], title: 'Terraza Pineda', text }
    } catch {
      // CORS unavailable — share the URL so at least the sheet opens
      shareData = { title: 'Terraza Pineda', text, url: url.split('?')[0] }
    }
    await navigator.share(shareData)
  } catch (err) {
    if (err.name !== 'AbortError') {
      await downloadCard(url, 'terraza-pineda.png')
    }
  }
}

</script>
