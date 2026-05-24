<script setup lang="ts">
defineProps<{ collapsed: boolean }>()
const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <div class="flex items-center justify-between px-4 py-4 border-b border-slate-100">
    <div v-if="!collapsed" class="flex items-center gap-2">
      <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-violet-500 text-sm font-bold text-white">
        DS
      </span>
    </div>
    <div v-else class="flex w-full justify-center">
      <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-violet-500 text-sm font-bold text-white">
        DS
      </span>
    </div>
    <button
      class="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
      @click="emit('toggle')"
    >
      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path v-if="collapsed" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
        <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7M19 19l-7-7 7-7" />
      </svg>
    </button>
  </div>
</template>
