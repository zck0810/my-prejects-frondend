<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

defineProps<{
  visible: boolean
  x: number
  y: number
  selectedText: string
}>()

const emit = defineEmits<{
  close: []
  createNote: []
}>()

function onMouseDown() {
  emit('close')
}

onMounted(() => document.addEventListener('mousedown', onMouseDown))
onUnmounted(() => document.removeEventListener('mousedown', onMouseDown))
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="fixed z-[100] min-w-[140px] rounded-lg border border-slate-200 bg-white shadow-xl py-1"
      :style="{ left: x + 'px', top: y + 'px' }"
    >
      <div class="px-3 py-1 text-xs text-slate-400 truncate max-w-[200px]">
        "{{ selectedText }}"
      </div>
      <button
        class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-sky-50 hover:text-sky-600 transition-colors"
        @mousedown.stop="emit('createNote')"
      >
        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        追问
      </button>
    </div>
  </Teleport>
</template>
