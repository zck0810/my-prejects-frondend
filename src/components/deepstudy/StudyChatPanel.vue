<template>
  <div class="flex h-full w-full overflow-hidden bg-white">
    <div class="flex min-w-0 flex-1 flex-col bg-white">
      <div v-if="!hasStarted" class="flex flex-1 items-center justify-center px-5">
        <div class="w-full max-w-3xl">
          <h2 class="mb-6 text-center text-2xl font-semibold text-slate-800">开始一次深度学习</h2>
          <ChatInput :sending="sending" :centered="true" @send="emit('send', $event)" />
        </div>
      </div>
      <template v-else>
        <ChatMessageList
          :messages="messages" :message-notes="messageNotes" :context-menu="contextMenu"
          @update:context-menu="(d: any) => emit('updateContext', d)"
          @create-note="emit('createNote', $event)"
          @copy-message="emit('copyMessage', $event)"
          @edit-message="(msgId: number, content: string) => emit('editMessage', msgId, content)"
          @delete-message="emit('deleteMessage', $event)"
          @open-note-thread="emit('openNoteThread', $event)"
          @show-note-history="emit('showNoteHistory', $event)"
        />
        <div class="border-t border-slate-100 bg-white px-4 py-4">
          <ChatInput :sending="sending" :centered="false" @send="emit('send', $event)" />
        </div>
      </template>
    </div>
    <NoteDrawer
      :stack="noteStack"
      @close="emit('closeNotePanel', $event)"
      @send-chat="emit('sendNoteChat', $event)"
      @copy-message="emit('copyNoteMessage', $event)"
      @edit-message="emit('editNoteMessage', $event)"
      @delete-message="emit('deleteNoteMessage', $event)"
      @create-sub-note="emit('createSubNote', $event)"
    />
    <ContextMenu
      :visible="contextMenu.visible" :x="contextMenu.x" :y="contextMenu.y" :selected-text="contextMenu.selectedText"
      @close="emit('closeContextMenu')"
      @create-note="emit('createNote', { messageId: contextMenu.messageId, selectedText: contextMenu.selectedText, startOffset: contextMenu.startOffset, endOffset: contextMenu.endOffset })"
    />
  </div>
</template>

<script setup lang="ts">
import type { ContextMenuData, Message, NotePanelData, NoteThread } from '../../types/deepstudy'
import ChatMessageList from './ChatMessageList.vue'
import ChatInput from './ChatInput.vue'
import ContextMenu from './ContextMenu.vue'
import NoteDrawer from './NoteDrawer.vue'

defineProps<{
  messages: Message[]; hasStarted: boolean; sending: boolean
  noteStack: NotePanelData[]; messageNotes: Map<number, NoteThread[]>
  contextMenu: ContextMenuData; noteThreadListVisible: boolean; noteThreadListThreads: NoteThread[]
}>()

const emit = defineEmits<{
  send: [question: string]; closeContextMenu: []
  createNote: [data: { messageId: number; selectedText: string; startOffset: number; endOffset: number }]
  copyMessage: [content: string]; editMessage: [messageId: number, content: string]; deleteMessage: [messageId: number]
  showNoteHistory: [messageId: number]; openNoteThread: [threadId: number]
  selectNoteThread: [threadId: number]; closeNoteHistory: []
  closeNotePanel: [index: number]; sendNoteChat: [data: { index: number; question: string }]
  copyNoteMessage: [content: string]
  editNoteMessage: [data: { index: number; messageIdx: number; content: string }]
  deleteNoteMessage: [data: { index: number; messageIdx: number }]
  createSubNote: [data: { index: number; selectedText: string; messageIdx: number }]
  updateContext: [data: Partial<ContextMenuData>]
}>()
</script>
