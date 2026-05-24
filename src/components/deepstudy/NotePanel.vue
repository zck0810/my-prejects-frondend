<template>
  <div class="flex h-full flex-col">
    <div class="flex items-center justify-between border-b border-slate-100 px-4 py-3">
      <div class="flex items-center gap-2 text-sm text-slate-500 truncate min-w-0">
        <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <span class="truncate">笔记: "{{ panel.selectedText.slice(0, 20) }}{{ panel.selectedText.length > 20 ? '...' : '' }}"</span>
      </div>
      <button class="rounded p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100" @click="emit('close', index)">
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
      </button>
    </div>

    <!-- New question input -->
    <div v-if="!panel.question && !panel.loading" class="flex-1 flex flex-col p-4">
      <div class="flex-1 flex flex-col items-center justify-center">
        <div class="w-full space-y-4">
          <div class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div class="text-xs text-slate-400 mb-1">选中文本</div>
            <div class="text-sm text-slate-700 italic">"{{ panel.selectedText }}"</div>
          </div>
          <div class="relative">
            <textarea ref="inputRef" v-model="inputQuestion" placeholder="输入笔记问题，按 Enter 发送" rows="3"
              class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 resize-none outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/20 transition-colors"
              @keydown="onKeydown" />
            <button :disabled="!inputQuestion.trim()" class="absolute right-2 bottom-2 rounded-lg p-1.5 text-sky-500 hover:bg-sky-50 disabled:text-slate-300 disabled:hover:bg-transparent" @click="send">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Chat mode -->
    <template v-else>
      <div class="flex-1 overflow-y-auto p-4 space-y-4">
        <!-- Initial question -->
        <div v-if="panel.question" class="flex justify-end">
          <div class="max-w-[85%] rounded-xl px-3 py-2 text-sm bg-sky-500 text-white rounded-br-md">{{ panel.question }}</div>
        </div>

        <template v-for="(msg, msgIdx) in panel.messages" :key="msg.id || msgIdx">
          <div v-if="msg.role === 'user'" class="flex justify-end">
            <div class="max-w-[85%] rounded-xl px-3 py-2 text-sm bg-sky-500 text-white rounded-br-md">{{ msg.content }}</div>
          </div>
          <div v-else class="flex justify-start" @contextmenu="(e: MouseEvent) => onRightClick(e, msgIdx)">
            <div class="max-w-[90%] rounded-xl px-4 py-3 text-sm bg-slate-100 text-slate-800 rounded-bl-md">
              <!-- Real message with controls -->
              <template v-if="msg.id > 0">
                <!-- Edit mode -->
                <div v-if="editingMsgIdx === msgIdx" class="space-y-2">
                  <textarea v-model="editText" rows="5" class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm resize-none outline-none focus:border-sky-400" />
                  <div class="flex gap-2">
                    <button class="rounded bg-sky-500 px-3 py-1 text-xs text-white hover:bg-sky-600" @click="saveEdit(msgIdx)">保存</button>
                    <button class="rounded border border-slate-300 px-3 py-1 text-xs text-slate-600 hover:bg-slate-50" @click="cancelEdit">取消</button>
                  </div>
                </div>
                <template v-else>
                  <div
                    :data-message-id="msg.id || 0" :data-parent-type="'note_thread'" :data-parent-thread-id="panel.threadId || undefined"
                    class="markdown-body note-content text-sm leading-[1.8] text-slate-800 select-text"
                    v-html="renderedHtml[msgIdx]" />
                  <div class="flex items-center gap-1 mt-2 text-xs text-slate-400">
                    <button class="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200 hover:text-slate-600" title="复制" @click="onCopy(msg.content)">
                      <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>复制
                    </button>
                    <button class="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200 hover:text-slate-600" title="编辑" @click="startEdit(msgIdx, msg.content)">
                      <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>编辑
                    </button>
                    <button class="flex items-center gap-1 px-2 py-1 rounded hover:bg-red-50 hover:text-red-500" title="删除" @click="emit('deleteMessage', { index, messageIdx: msgIdx })">
                      <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>删除
                    </button>
                  </div>
                </template>
              </template>
              <!-- Streaming placeholder -->
              <template v-else>
                <div class="markdown-body note-content text-sm leading-[1.8] text-slate-800 select-text" v-html="renderedHtml[msgIdx]" />
                <div v-if="!msg.content" class="flex items-center gap-1 text-xs text-slate-400 mt-1">
                  <svg class="h-3 w-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" /><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  生成中...
                </div>
              </template>
            </div>
          </div>
        </template>

        <div v-if="panel.loading && panel.messages.length > 0 && panel.messages[panel.messages.length - 1].id > 0" class="flex items-center gap-2 text-sm text-slate-400">
          <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" /><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
          AI 正在回答...
        </div>
      </div>

      <div v-if="panel.question && !panel.loading" class="border-t border-slate-100 p-3">
        <div class="flex gap-2">
          <textarea v-model="inputQuestion" placeholder="输入笔记问题..." rows="2" class="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 resize-none outline-none focus:border-sky-400" @keydown="onKeydown" />
          <button :disabled="!inputQuestion.trim()" class="self-end rounded-lg bg-sky-500 px-4 py-2 text-sm text-white hover:bg-sky-600 disabled:bg-slate-300" @click="send">发送</button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, nextTick } from 'vue'
import { marked } from 'marked'
import type { NotePanelData } from '../../types/deepstudy'

marked.setOptions({ breaks: true, gfm: true })

const props = defineProps<{ panel: NotePanelData; index: number }>()

const emit = defineEmits<{
  close: [index: number]
  sendChat: [data: { index: number; question: string }]
  copyMessage: [content: string]
  editMessage: [data: { index: number; messageIdx: number; content: string }]
  deleteMessage: [data: { index: number; messageIdx: number }]
  createSubNote: [data: { index: number; selectedText: string; messageIdx: number }]
}>()

const inputQuestion = ref('')
const inputRef = ref<HTMLTextAreaElement | null>(null)
const editingMsgIdx = ref<number | null>(null)
const editText = ref('')

function md2html(c: string): string { try { return marked.parse(c) as string } catch { return c } }

const renderedHtml = computed(() => {
  const map: Record<number, string> = {}
  for (let i = 0; i < props.panel.messages.length; i++) {
    const m = props.panel.messages[i]
    if (m.role === 'assistant') map[i] = md2html(m.content)
  }
  return map
})

function autoFocus() { if (!props.panel.question && !props.panel.loading) nextTick(() => inputRef.value?.focus()) }
autoFocus()

function send() { const q = inputQuestion.value.trim(); if (!q) return; emit('sendChat', { index: props.index, question: q }); inputQuestion.value = '' }
function onKeydown(e: KeyboardEvent) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }

function onCopy(c: string) {
  navigator.clipboard.writeText(c).catch(() => { const t = document.createElement('textarea'); t.value = c; document.body.appendChild(t); t.select(); document.execCommand('copy'); document.body.removeChild(t) })
  emit('copyMessage', c)
}

function startEdit(i: number, c: string) { editingMsgIdx.value = i; editText.value = c }
function saveEdit(i: number) { emit('editMessage', { index: props.index, messageIdx: i, content: editText.value }); editingMsgIdx.value = null }
function cancelEdit() { editingMsgIdx.value = null }

function onRightClick(e: MouseEvent, i: number) {
  const s = window.getSelection(); if (!s || s.rangeCount === 0 || s.isCollapsed) return
  const t = s.toString().trim(); if (!t) return
  e.preventDefault(); emit('createSubNote', { index: props.index, selectedText: t, messageIdx: i })
}
</script>

<style scoped>
.markdown-body :deep(h1), .markdown-body :deep(h2), .markdown-body :deep(h3), .markdown-body :deep(h4) { font-weight: 600; line-height: 1.4; margin: 0.8em 0 0.4em; }
.markdown-body :deep(h1) { font-size: 1.3em; } .markdown-body :deep(h2) { font-size: 1.15em; } .markdown-body :deep(h3) { font-size: 1.05em; }
.markdown-body :deep(p) { margin: 0.4em 0; }
.markdown-body :deep(ul), .markdown-body :deep(ol) { padding-left: 1.5em; margin: 0.4em 0; }
.markdown-body :deep(li) { margin: 0.2em 0; }
.markdown-body :deep(code) { background: #e2e8f0; padding: 0.15em 0.4em; border-radius: 4px; font-size: 0.9em; }
.markdown-body :deep(pre) { background: #1e293b; color: #e2e8f0; padding: 0.75em; border-radius: 6px; overflow-x: auto; margin: 0.4em 0; line-height: 1.5; }
.markdown-body :deep(pre code) { background: none; padding: 0; color: inherit; }
.markdown-body :deep(blockquote) { border-left: 3px solid #38bdf8; padding-left: 0.75em; color: #64748b; margin: 0.4em 0; }
.markdown-body :deep(table) { border-collapse: collapse; margin: 0.4em 0; width: 100%; }
.markdown-body :deep(th), .markdown-body :deep(td) { border: 1px solid #e2e8f0; padding: 0.4em 0.6em; text-align: left; }
.markdown-body :deep(th) { background: #f8fafc; font-weight: 600; }
.markdown-body :deep(a) { color: #0284c7; text-decoration: underline; }
</style>
