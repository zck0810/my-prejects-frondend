<template>
  <div class="flex-1 overflow-y-auto" @contextmenu="onContextMenu">
    <div class="mx-auto w-full max-w-3xl px-4 py-6 space-y-6">
      <div v-for="msg in messages" :key="msg.id">
        <!-- AI message -->
        <div v-if="msg.role === 'assistant'" class="flex gap-4">
          <div class="shrink-0 mt-0.5">
            <span class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-xs font-bold text-white">AI</span>
          </div>
          <div class="flex-1 min-w-0">
            <!-- Edit mode -->
            <div v-if="editingMessageId === msg.id" class="space-y-2">
              <textarea v-model="editText" rows="6" class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 resize-none outline-none focus:border-sky-400" />
              <div class="flex gap-2">
                <button class="rounded-lg bg-sky-500 px-3 py-1 text-xs text-white hover:bg-sky-600" @click="saveEdit">保存</button>
                <button class="rounded-lg border border-slate-300 px-3 py-1 text-xs text-slate-600 hover:bg-slate-50" @click="cancelEdit">取消</button>
              </div>
            </div>
            <!-- Display mode -->
            <template v-else>
              <div :data-message-id="msg.id" data-parent-type="message" class="message-content markdown-body text-sm leading-[1.8] text-slate-800 select-text" v-html="renderedHtml[msg.id]" />
              <!-- Loading animation for streaming -->
              <div v-if="msg.id < 0 && !msg.content" class="flex items-center gap-2 mt-1 text-xs text-slate-400">
                <svg class="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" /><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                生成中...
              </div>
              <!-- Controls only for completed messages -->
              <div v-if="msg.id > 0" class="flex items-center gap-1 mt-2 text-xs text-slate-400">
                <button class="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-100 hover:text-slate-600 transition-colors" title="复制" @click="onCopy(msg.content)">
                  <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>复制
                </button>
                <button class="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-100 hover:text-slate-600 transition-colors" title="编辑" @click="startEdit(msg)">
                  <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>编辑
                </button>
                <button v-if="messageNotes.get(msg.id)?.length" class="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-100 hover:text-sky-600 transition-colors" title="笔记标注" @click="emit('showNoteHistory', msg.id)">
                  <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>笔记标注
                </button>
                <button class="flex items-center gap-1 px-2 py-1 rounded hover:bg-red-50 hover:text-red-500 transition-colors" title="删除" @click="emit('deleteMessage', msg.id)">
                  <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>删除
                </button>
              </div>
            </template>
          </div>
        </div>
        <!-- User message -->
        <div v-else class="flex gap-4">
          <div class="shrink-0 mt-0.5">
            <span class="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-xs font-bold text-white">Q</span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-sm leading-[1.8] text-slate-800 whitespace-pre-wrap break-words select-text">{{ msg.content }}</div>
          </div>
        </div>
      </div>
      <div v-if="messages.length === 0" class="flex items-center justify-center h-full text-slate-400 text-sm py-20">向 AI 提出你的第一个学习问题</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { marked } from 'marked'
import type { ContextMenuData, Message, NoteThread } from '../../types/deepstudy'

marked.setOptions({ breaks: true, gfm: true })

const props = defineProps<{
  messages: Message[]
  messageNotes: Map<number, NoteThread[]>
  contextMenu: ContextMenuData
}>()

const emit = defineEmits<{
  'update:contextMenu': [data: Partial<ContextMenuData>]
  createNote: [data: { messageId: number; selectedText: string; startOffset: number; endOffset: number }]
  copyMessage: [content: string]
  editMessage: [messageId: number, content: string]
  deleteMessage: [messageId: number]
  openNoteThread: [threadId: number]
  showNoteHistory: [messageId: number]
}>()

const editingMessageId = ref<number | null>(null)
const editText = ref('')

function md2html(c: string): string { try { return marked.parse(c) as string } catch { return c } }

// Reactive rendered HTML — updated on every content change during streaming
const renderedHtml = computed(() => {
  const map: Record<number, string> = {}
  for (const msg of props.messages) {
    if (msg.role === 'assistant') map[msg.id] = md2html(msg.content)
  }
  return map
})

function onCopy(content: string) {
  navigator.clipboard.writeText(content).catch(() => {
    const t = document.createElement('textarea'); t.value = content; document.body.appendChild(t); t.select(); document.execCommand('copy'); document.body.removeChild(t)
  })
  emit('copyMessage', content)
}

function startEdit(msg: Message) { editingMessageId.value = msg.id; editText.value = msg.content }
function saveEdit() { if (editingMessageId.value !== null) emit('editMessage', editingMessageId.value, editText.value); editingMessageId.value = null; editText.value = '' }
function cancelEdit() { editingMessageId.value = null; editText.value = '' }

function onMouseUp() {
  const s = window.getSelection()
  if (!s || s.rangeCount === 0 || s.isCollapsed) { emit('update:contextMenu', { visible: false }); return }
  if (!s.toString().trim()) { emit('update:contextMenu', { visible: false }); return }
}

function onContextMenu(event: MouseEvent) {
  const s = window.getSelection(); if (!s || s.rangeCount === 0 || s.isCollapsed) return
  const text = s.toString().trim(); if (!text) return
  event.preventDefault()
  const range = s.getRangeAt(0)
  const container = range.commonAncestorContainer
  let el: HTMLElement | null = container instanceof HTMLElement ? container : container.parentElement
  while (el && !el.dataset.messageId) el = el.parentElement
  if (!el || !el.dataset.messageId) return
  const messageId = Number(el.dataset.messageId)
  const parentType = (el.dataset.parentType || 'message') as 'message' | 'note_thread'
  const parentThreadId = el.dataset.parentThreadId ? Number(el.dataset.parentThreadId) : null
  const msgContainer = el.closest('.message-content') as HTMLElement || el
  const beforeRange = document.createRange(); beforeRange.setStart(msgContainer, 0); beforeRange.setEnd(range.startContainer, range.startOffset)
  const domStart = (beforeRange.toString() || '').length; const domEnd = domStart + text.length
  emit('update:contextMenu', { visible: true, x: event.clientX, y: event.clientY, selectedText: text, startOffset: domStart, endOffset: domEnd, messageId, parentType, parentThreadId })
}

onMounted(() => document.addEventListener('mouseup', onMouseUp))
onUnmounted(() => document.removeEventListener('mouseup', onMouseUp))
</script>

<style scoped>
.markdown-body :deep(h1), .markdown-body :deep(h2), .markdown-body :deep(h3), .markdown-body :deep(h4) { font-weight: 600; line-height: 1.4; margin: 1em 0 0.5em; }
.markdown-body :deep(h1) { font-size: 1.4em; } .markdown-body :deep(h2) { font-size: 1.2em; } .markdown-body :deep(h3) { font-size: 1.1em; } .markdown-body :deep(h4) { font-size: 1.05em; }
.markdown-body :deep(p) { margin: 0.5em 0; }
.markdown-body :deep(ul), .markdown-body :deep(ol) { padding-left: 1.5em; margin: 0.5em 0; }
.markdown-body :deep(li) { margin: 0.25em 0; }
.markdown-body :deep(code) { background: #f1f5f9; padding: 0.15em 0.4em; border-radius: 4px; font-size: 0.9em; font-family: 'JetBrains Mono', 'Fira Code', monospace; }
.markdown-body :deep(pre) { background: #1e293b; color: #e2e8f0; padding: 1em; border-radius: 8px; overflow-x: auto; margin: 0.75em 0; line-height: 1.5; }
.markdown-body :deep(pre code) { background: none; padding: 0; color: inherit; }
.markdown-body :deep(blockquote) { border-left: 3px solid #38bdf8; padding-left: 1em; color: #64748b; margin: 0.5em 0; }
.markdown-body :deep(table) { border-collapse: collapse; margin: 0.75em 0; width: 100%; }
.markdown-body :deep(th), .markdown-body :deep(td) { border: 1px solid #e2e8f0; padding: 0.5em 0.75em; text-align: left; }
.markdown-body :deep(th) { background: #f8fafc; font-weight: 600; }
.markdown-body :deep(hr) { border: none; border-top: 1px solid #e2e8f0; margin: 1em 0; }
.markdown-body :deep(a) { color: #0284c7; text-decoration: underline; }
</style>
