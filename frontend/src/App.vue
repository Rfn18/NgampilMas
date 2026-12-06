<script setup lang="ts">
import { RouterView } from 'vue-router'
import { Toaster } from '@/components/ui/sonner'
import ConfirmHost from '@/components/common/ConfirmHost.vue'
</script>

<template>
  <RouterView />
  <Toaster />
  <ConfirmHost />
</template>
