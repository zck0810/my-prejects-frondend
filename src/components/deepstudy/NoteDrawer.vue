<template>
  <div v-if="stack.length > 0" class="flex flex-row-reverse">
    <TransitionGroup name="panel">
      <div v-for="(panel, idx) in stack" :key="'note-' + (panel.threadId ?? 'new-' + idx)" class="w-[420px] max-w-[90vw] border-l border-slate-200 bg-white" :style="{ zIndex: idx + 1 }">
        <NotePanel :panel="panel" :index="idx"
          @close="emit('close', $event)"
          @send-chat="emit('sendChat', $event)"
          @copy-message="emit('copyMessage', $event)"
          @edit-message="emit('editMessage', $event)"
          @delete-message="emit('deleteMessage', $event)"
          @create-sub-note="emit('createSubNote', $event)"
        />
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import NotePanel from './NotePanel.vue'
import type { NotePanelData } from '../../types/deepstudy'

defineProps<{ stack: NotePanelData[] }>()

const emit = defineEmits<{
  close: [index: number]; sendChat: [data: { index: number; question: string }]
  copyMessage: [content: string]; editMessage: [data: { index: number; messageIdx: number; content: string }]
  deleteMessage: [data: { index: number; messageIdx: number }]
  createSubNote: [data: { index: number; selectedText: string; messageIdx: number }]
}>()
</script>

<style scoped>
.panel-enter-active, .panel-leave-active { transition: all 300ms ease; }
.panel-enter-from { transform: translateX(100%); opacity: 0; }
.panel-leave-to { transform: translateX(100%); opacity: 0; }
</style>
