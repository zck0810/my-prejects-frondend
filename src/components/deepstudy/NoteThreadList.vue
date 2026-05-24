<template>
  <Teleport to="body">
    <div v-if="visible" class="fixed inset-0 z-[200] flex items-center justify-center" @click.self="emit('close')">
      <div class="bg-white rounded-xl shadow-xl border border-slate-200 w-[380px] max-h-[400px] flex flex-col">
        <div class="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <span class="text-sm font-medium text-slate-700">历史笔记标注</span>
          <button class="rounded p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100" @click="emit('close')">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div class="flex-1 overflow-y-auto">
          <div v-if="threads.length === 0" class="px-4 py-8 text-center text-sm text-slate-400">暂无笔记标注</div>
          <div v-for="t in threads" :key="t.id" class="flex items-center border-b border-slate-50 hover:bg-sky-50 transition-colors">
            <button class="flex-1 text-left px-4 py-3" @click="emit('select', t.id)">
              <div class="text-sm text-slate-700 font-medium truncate">{{ t.title }}</div>
              <div class="text-xs text-slate-400 mt-0.5">"{{ t.selectedText.slice(0, 50) }}{{ t.selectedText.length > 50 ? '...' : '' }}"</div>
            </button>
            <button class="shrink-0 px-3 py-1 text-xs text-red-400 hover:text-red-600 hover:bg-red-50 rounded mr-2 transition-colors" @click.stop="emit('delete', t.id)">
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import type { NoteThread } from '../../types/deepstudy'

defineProps<{ visible: boolean; threads: NoteThread[] }>()
const emit = defineEmits<{ close: []; select: [threadId: number]; delete: [threadId: number] }>()
</script>
