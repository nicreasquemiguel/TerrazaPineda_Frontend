<!-- Frame shared by the staff pages: sidebar, title and the main action -->
<template>
  <div class="min-h-screen bg-gray-50 pt-14 md:pt-0">
    <AdminSidebar />
    <div class="md:ml-64">
      <header class="flex flex-wrap gap-3 justify-between items-center px-4 py-5 bg-white border-b border-gray-200 md:px-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">{{ title }}</h1>
          <p v-if="subtitle" class="mt-1 text-sm text-gray-600">{{ subtitle }}</p>
        </div>
        <slot name="actions" />
      </header>
      <div class="px-4 py-6 space-y-6 max-w-7xl md:px-6">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup>
import AdminSidebar from '@/components/AdminSidebar.vue'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
</script>
