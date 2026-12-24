<!-- Rules use FontAwesome classes and extras use Iconify names -->
<template>
  <i v-if="icon.startsWith('fa-')" :class="icon" class="w-5 text-lg text-center" aria-hidden="true"></i>
  <Icon v-else :icon="icon" class="w-6 h-6" aria-hidden="true" />
</template>

<script setup>
import { Icon } from '@iconify/vue'

defineProps({ icon: { type: String, required: true } })
</script>
