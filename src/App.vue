<template>
  <div class="flex flex-col min-h-screen bg-gray-50">
    <Navbar v-if="!isAdminPage" />
    <main class="flex-1" :class="isAdminPage ? '' : 'pt-16'">
      <!-- Another event is another page: nothing of the previous one stays -->
      <router-view :key="route.params.id" />
    </main>
    <Footer v-if="!isAdminPage" />
  </div>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
import { useAuthStore } from '@/stores/auth'
import { claimDevice } from '@/utils/push'

const route = useRoute()
const authStore = useAuthStore()

// Admin pages bring their own sidebar, so they hide the public navbar and footer
const isAdminPage = computed(() => !!route.meta.requiresStaff)

// Confirm the stored session is still good
onMounted(() => authStore.fetchUser())

watch(() => authStore.user?.id, id => { if (id) claimDevice() }, { immediate: true })
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style> 