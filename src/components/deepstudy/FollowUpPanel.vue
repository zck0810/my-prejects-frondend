<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { marked } from 'marked'
import type { FollowUpPanelData } from '../../types/deepstudy'
import { buildPositionMap, domStartToRaw, domEndToRaw, renderAnnotatedMarkdown } from '../../utils/markdown'

marked.setOptions({ breaks: true, gfm: true })

const props = defineProps<{
  panel: FollowUpPanelData
  index: number
  total: number
  annotatedTexts: Map<string, { followUpId: number; messageId: number; start: number; end: number }>
}>()

const emit = defineEmits<{
  close: []
  send: [question: string]
  openAnnotation: [data: { messageId: number; start: number; end: number }]
  openFollowUpMenu: [data: any]
}>()

const followUpQuestion = ref('')
const followUpInputRef = ref<HTMLTextAreaElement | null>(null)

// Auto-focus input when panel opens with empty question
function autoFocusIfNeeded() {
  if (!props.panel.question && !props.panel.loading) {
    nextTick(() => {
      followUpInputRef.value?.focus()
    })
  }
}
autoFocusIfNeeded()

function sendFollowUpQuestion() {
  const q = followUpQuestion.value.trim()
  if (!q) return
  emit('send', q)
  followUpQuestion.value = ''
}

function onFollowUpKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    sendFollowUpQuestion()
  }
}

function renderedAnswerContent(content: string, messageId: number): string {
  const annos = Array.from(props.annotatedTexts.entries())
    .filter(([, v]) => v.messageId === messageId)
    .map(([key, info]) => ({ key, start: info.start, end: info.end }))
  if (annos.length === 0) return md2html(content)
  return renderAnnotatedMarkdown(content, annos)
}

function md2html(content: string): string {
  try {
    return marked.parse(content) as string
  } catch {
    return content
  }
}

function onAnnotatedClick(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (target.tagName === 'U' && target.dataset.key) {
    const keys = target.dataset.key.split(',')
    const firstKey = keys[0]
    const info = props.annotatedTexts.get(firstKey)
    if (info) {
      emit('openAnnotation', { messageId: info.messageId, start: info.start, end: info.end })
    }
  }
}

function onContextMenu(event: MouseEvent) {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return
  const text = selection.toString().trim()
  if (!text) return

  event.preventDefault()
  const range = selection.getRangeAt(0)
  const container = range.commonAncestorContainer
  let el: HTMLElement | null = container instanceof HTMLElement ? container : container.parentElement
  while (el && !el.dataset.messageId) {
    el = el.parentElement
  }
  if (!el || !el.dataset.messageId) return

  const contentId = Number(el.dataset.messageId)
  const parentType = 'follow_up' as const

  // Compute DOM offset (plain text)
  const beforeRange = document.createRange()
  beforeRange.setStart(el, 0)
  beforeRange.setEnd(range.startContainer, range.startOffset)
  const domStart = (beforeRange.toString() || '').length
  const domEnd = domStart + text.length

  // Convert DOM offsets to raw markdown offsets using panel's answer content
  let startOffset = domStart
  let endOffset = domEnd
  const answer = props.panel.answer
  if (answer) {
    const { plainToRaw, plainText } = buildPositionMap(answer)
    const plainSlice = plainText.slice(domStart, domEnd)
    if (plainSlice === text) {
      startOffset = domStartToRaw(plainToRaw, domStart)
      endOffset = domEndToRaw(plainToRaw, domEnd, answer.length)
    }
  }

  const key = `${contentId}:${startOffset}:${endOffset}`
  const existing = props.annotatedTexts.get(key)

  emit('openFollowUpMenu', {
    visible: true, x: event.clientX, y: event.clientY,
    selectedText: text, startOffset, endOffset,
    messageId: contentId,
    parentType,
    parentFollowUpId: contentId,
    hasFollowUp: !!existing, followUpId: existing?.followUpId ?? null,
  })
}
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="flex items-center justify-between border-b border-slate-100 px-4 py-3">
      <div class="flex items-center gap-2 text-sm text-slate-500 truncate">
        <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="truncate">追问 "{{ panel.selectedText }}"</span>
      </div>
      <button
        class="rounded p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        @click="emit('close')"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Input state: question not yet asked -->
    <div v-if="!panel.question && !panel.loading" class="flex-1 flex flex-col p-4">
      <div class="flex-1 flex flex-col items-center justify-center">
        <div class="w-full max-w-md space-y-4">
          <div class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div class="text-xs text-slate-400 mb-1">选中文本</div>
            <div class="text-sm text-slate-700 italic">"{{ panel.selectedText }}"</div>
          </div>
          <div class="relative">
            <textarea
              ref="followUpInputRef"
              v-model="followUpQuestion"
              placeholder="输入追问问题，按 Enter 发送，Shift+Enter 换行"
              rows="3"
              class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 resize-none outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/20 transition-colors"
              @keydown="onFollowUpKeydown"
            />
            <button
              :disabled="!followUpQuestion.trim()"
              class="absolute right-2 bottom-2 rounded-lg p-1.5 text-sky-500 hover:bg-sky-50 disabled:text-slate-300 disabled:hover:bg-transparent transition-colors"
              @click="sendFollowUpQuestion"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Answered state: question + answer -->
    <div v-else class="flex-1 overflow-y-auto p-4 space-y-4" @contextmenu="onContextMenu" @click="onAnnotatedClick">
      <div class="flex justify-end">
        <div class="max-w-[85%] rounded-xl px-3 py-2 text-sm bg-sky-500 text-white rounded-br-md">
          {{ panel.question }}
        </div>
      </div>

      <div v-if="panel.loading" class="flex items-center gap-2 text-sm text-slate-400">
        <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        AI 正在回答...
      </div>
      <div v-else-if="panel.answer" class="flex justify-start">
        <div class="max-w-[90%] rounded-xl px-4 py-3 text-sm bg-slate-100 text-slate-800 rounded-bl-md">
          <div
            :data-message-id="panel.followUpId ?? 0"
            data-parent-type="follow_up"
            class="message-content markdown-body text-sm leading-[1.8] text-slate-800 select-text"
            v-html="renderedAnswerContent(panel.answer, panel.followUpId ?? 0)"
          />
        </div>
      </div>
    </div>

    <div v-if="panel.loading" class="border-t border-slate-100 px-4 py-3 text-xs text-slate-400">
      AI 正在生成回答...
    </div>
  </div>
</template>

<style scoped>
.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4) {
  font-weight: 600;
  line-height: 1.4;
  margin: 1em 0 0.5em;
}
.markdown-body :deep(h1) { font-size: 1.3em; }
.markdown-body :deep(h2) { font-size: 1.15em; }
.markdown-body :deep(h3) { font-size: 1.05em; }
.markdown-body :deep(p) { margin: 0.5em 0; }
.markdown-body :deep(ul),
.markdown-body :deep(ol) { padding-left: 1.5em; margin: 0.5em 0; }
.markdown-body :deep(li) { margin: 0.2em 0; }
.markdown-body :deep(code) {
  background: #e2e8f0;
  padding: 0.15em 0.4em;
  border-radius: 4px;
  font-size: 0.9em;
}
.markdown-body :deep(pre) {
  background: #1e293b;
  color: #e2e8f0;
  padding: 0.75em;
  border-radius: 6px;
  overflow-x: auto;
  margin: 0.5em 0;
  line-height: 1.5;
}
.markdown-body :deep(pre code) { background: none; padding: 0; color: inherit; }
.markdown-body :deep(blockquote) {
  border-left: 3px solid #38bdf8;
  padding-left: 0.75em;
  color: #64748b;
  margin: 0.5em 0;
}
.markdown-body :deep(table) { border-collapse: collapse; margin: 0.5em 0; width: 100%; }
.markdown-body :deep(th),
.markdown-body :deep(td) { border: 1px solid #e2e8f0; padding: 0.4em 0.6em; text-align: left; }
.markdown-body :deep(th) { background: #f8fafc; font-weight: 600; }
.markdown-body :deep(a) { color: #0284c7; text-decoration: underline; }
</style>

<style>
.annotation-link {
  text-decoration-color: #38bdf8;
  text-decoration-thickness: 2px;
  text-underline-offset: 2px;
  cursor: pointer;
}
.annotation-link:hover {
  color: #0284c7;
}
</style>
