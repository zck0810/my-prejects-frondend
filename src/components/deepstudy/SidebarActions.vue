<script setup lang="ts">
defineProps<{ collapsed: boolean }>()
const emit = defineEmits<{ newChat: []; openSearch: [] }>()
</script>

<template>
  <div class="border-b border-slate-100 p-3 space-y-2">
    <button
      v-if="!collapsed"
      class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-600 transition-colors"
      @click="emit('newChat')"
    >
      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
      </svg>
      新聊天
    </button>
    <button
      v-if="!collapsed"
      class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-sky-50 hover:text-sky-600 transition-colors"
      @click="emit('openSearch')"
    >
      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      搜索聊天
    </button>
    <button
      v-else
      class="flex w-full justify-center rounded-lg py-2 text-slate-500 hover:bg-sky-50 hover:text-sky-600 transition-colors"
      title="新聊天"
      @click="emit('newChat')"
    >
      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
      </svg>
    </button>
  </div>
</template>
