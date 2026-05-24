<template>
  <main v-if="currentUser" class="flex h-screen bg-white text-slate-950">
    <DeepStudySidebar
      :collapsed="sidebarCollapsed"
      :categories="categories"
      :recent-sessions="recentSessions"
      :current-session-id="currentSessionId"
      :user="currentUser"
      @toggle-collapse="toggleSidebar"
      @new-chat="newChat"
      @open-search="openSearchDialog"
      @select-session="selectSession"
      @categorize-session="onCategorizeSession"
      @create-category="onCreateCategory"
      @delete-category="onDeleteCategory"
      @delete-session="onDeleteSessionFromSidebar"
      @uncategorize-session="onUncategorizeSession"
      @logout="onLogout"
    />
    <StudyChatPanel
      class="flex-1"
      :messages="messages"
      :has-started="hasStarted"
      :sending="sending"
      :note-stack="noteStack"
      :message-notes="messageNotes"
      :context-menu="contextMenu"
      :note-thread-list-visible="noteThreadListVisible"
      :note-thread-list-threads="noteThreadListThreads"
      @send="onSend"
      @close-context-menu="closeContextMenu"
      @create-note="onCreateNote"
      @copy-message="onCopyMessage"
      @edit-message="(msgId: number, content: string) => onEditMessage(msgId, content)"
      @delete-message="onDeleteMessage"
      @show-note-history="onShowNoteHistory"
      @open-note-thread="onOpenNoteThread"
      @close-note-panel="onCloseNotePanel"
      @send-note-chat="onSendNoteChat"
      @update-context="(data: Partial<ContextMenuData>) => Object.assign(contextMenu, data)"
      @edit-note-message="onEditNoteMessage"
      @delete-note-message="onDeleteNoteMessage"
      @create-sub-note="onCreateSubNote"
    />
    <SearchDialog
      ref="searchDialogRef"
      :visible="showSearchDialog"
      :recent-sessions="recentSessions"
      :current-session-id="currentSessionId"
      @close="showSearchDialog = false"
      @search="onSearch"
      @select-session="selectSession"
    />
    <NoteThreadList
      :visible="noteThreadListVisible"
      :threads="noteThreadListThreads"
      @close="noteThreadListVisible = false"
      @select="onSelectNoteThread"
      @delete="onDeleteNoteFromHistory"
    />
  </main>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import DeepStudySidebar from '../components/deepstudy/DeepStudySidebar.vue'
import StudyChatPanel from '../components/deepstudy/StudyChatPanel.vue'
import SearchDialog from '../components/deepstudy/SearchDialog.vue'
import NoteThreadList from '../components/deepstudy/NoteThreadList.vue'
import {
  listCategories, createCategory, deleteCategory,
  listSessions, searchSessions, startSessionStream, sendChatStream,
  getSessionMessages, categorizeSession, deleteSession,
  createNoteStream, getMessageNotes, getNoteThread,
  updateMessage, deleteMessage, deleteNoteThread,
  updateNoteMessage, deleteNoteMessage,
  noteChatStream,
} from '../api/deepstudy'
import { getStoredUser, clearAuth } from '../utils/auth'
import type {
  Category, Session, Message, NoteThread, NotePanelData, ContextMenuData,
} from '../types/deepstudy'

const router = useRouter()
const currentUser = getStoredUser()

const sidebarCollapsed = ref(false)
const categories = ref<Category[]>([])
const recentSessions = ref<Session[]>([])
const showSearchDialog = ref(false)
const searchDialogRef = ref<InstanceType<typeof SearchDialog> | null>(null)

const currentSessionId = ref<number | null>(null)
const messages = ref<Message[]>([])
const hasStarted = ref(false)
const sending = ref(false)

const noteStack = ref<NotePanelData[]>([])
const messageNotes = ref<Map<number, NoteThread[]>>(new Map())
const noteThreadListVisible = ref(false)
const noteThreadListThreads = ref<NoteThread[]>([])
const noteThreadListMessageId = ref<number | null>(null)

const contextMenu = reactive<ContextMenuData>({
  visible: false, x: 0, y: 0,
  selectedText: '', startOffset: 0, endOffset: 0,
  messageId: 0, parentType: 'message', parentThreadId: null,
})

onMounted(() => {
  if (!currentUser) { router.replace('/'); return }
  loadAll()
})

async function loadAll() {
  try {
    const [cats, sesses] = await Promise.all([listCategories(), listSessions()])
    categories.value = cats; recentSessions.value = sesses
  } catch { /* ignore */ }
}

async function loadCategories() { categories.value = await listCategories() }
async function loadRecentSessions() { recentSessions.value = await listSessions() }

async function loadSessionMessages(id: number) {
  const result = await getSessionMessages(id)
  messages.value = result.messages
  const notes = new Map<number, NoteThread[]>()
  for (const msg of result.messages) {
    if (msg.role === 'assistant') {
      try {
        const threads = await getMessageNotes(msg.id)
        if (threads.length > 0) notes.set(msg.id, threads)
      } catch { /* ignore */ }
    }
  }
  messageNotes.value = notes
}

function toggleSidebar() { sidebarCollapsed.value = !sidebarCollapsed.value }
function newChat() {
  currentSessionId.value = null; messages.value = []
  hasStarted.value = false; noteStack.value = []; messageNotes.value = new Map()
}

async function selectSession(id: number) {
  currentSessionId.value = id; hasStarted.value = true; noteStack.value = []
  await loadSessionMessages(id)
}

function openSearchDialog() { showSearchDialog.value = true }
async function onSearch(keyword: string) {
  searchDialogRef.value?.updateResults(await searchSessions(keyword))
}

async function onCreateCategory(name: string) { await createCategory({ name }); await loadCategories() }
async function onCategorizeSession(data: { sessionId: number; categoryId: number }) {
  await categorizeSession(data.sessionId, { categoryId: data.categoryId })
  await loadRecentSessions(); await loadCategories()
}

// ── Main chat ──

async function onSend(question: string) {
  if (sending.value) return
  sending.value = true; hasStarted.value = true
  const tempUserId = -Date.now(); const tempAssistantId = tempUserId - 1
  const targetSessionId = currentSessionId.value ?? 0
  messages.value.push(
    { id: tempUserId, sessionId: targetSessionId, role: 'user', content: question, createdAt: '' },
    { id: tempAssistantId, sessionId: targetSessionId, role: 'assistant', content: '', createdAt: '' },
  )
  const ai = messages.value.findIndex(m => m.id === tempAssistantId)
  const ui = messages.value.findIndex(m => m.id === tempUserId)
  try {
    if (!currentSessionId.value) {
      await startSessionStream({ question }, {
        onMeta: (meta) => {
          currentSessionId.value = meta.sessionId
          if (ui >= 0) messages.value[ui] = { ...messages.value[ui], id: meta.userMessageId, sessionId: meta.sessionId }
          if (ai >= 0) messages.value[ai] = { ...messages.value[ai], sessionId: meta.sessionId }
        },
        onToken: (t) => { if (ai >= 0) messages.value[ai].content += t },
        onDone: (r: any) => { if (ai >= 0) messages.value[ai] = { id: r.messageId, sessionId: r.sessionId, role: 'assistant', content: r.content, createdAt: '' } },
        onError: (m) => { if (ai >= 0) messages.value[ai].content = m },
      })
      await loadAll()
    } else {
      await sendChatStream({ sessionId: currentSessionId.value, question }, {
        onMeta: (meta) => { if (ui >= 0) messages.value[ui] = { ...messages.value[ui], id: meta.userMessageId, sessionId: meta.sessionId } },
        onToken: (t) => { if (ai >= 0) messages.value[ai].content += t },
        onDone: (r: any) => {
          if (ai >= 0) messages.value[ai] = { id: r.messageId, sessionId: r.sessionId, role: 'assistant', content: r.content, createdAt: '' }
          if (r.sessionTitle) { const i = recentSessions.value.findIndex(s => s.id === r.sessionId); if (i >= 0) recentSessions.value[i] = { ...recentSessions.value[i], title: r.sessionTitle } }
        },
        onError: (m) => { if (ai >= 0) messages.value[ai].content = m },
      })
      await loadRecentSessions()
    }
  } catch (e) { if (ai >= 0) messages.value[ai].content = e instanceof Error ? e.message : '发送失败' }
  finally { sending.value = false }
}

function onCopyMessage(_content: string) { /* copied in component */ }
async function onEditMessage(messageId: number, content: string) {
  await updateMessage(messageId, content)
  const i = messages.value.findIndex(m => m.id === messageId); if (i >= 0) messages.value[i] = { ...messages.value[i], content }
}
async function onDeleteMessage(messageId: number) {
  if (!currentSessionId.value) return
  await deleteMessage(messageId, currentSessionId.value)
  await loadSessionMessages(currentSessionId.value)
}

// ── Notes ──

function onCreateNote(data: { messageId: number; selectedText: string; startOffset: number; endOffset: number }) {
  noteStack.value.push({
    threadId: null, parentMessageId: data.messageId,
    parentThreadId: contextMenu.parentThreadId, parentType: contextMenu.parentType,
    selectedText: data.selectedText, selectedStart: data.startOffset, selectedEnd: data.endOffset,
    question: null, messages: [], loading: false, editingMessageId: null, editContent: '',
  })
  closeContextMenu()
}

async function onSendNoteChat(data: { index: number; question: string }) {
  const panel = noteStack.value[data.index]; if (!panel) return
  panel.loading = true

  try {
    if (!panel.threadId) {
      panel.question = data.question
      const tempId = -Date.now()
      panel.messages.push({ id: tempId, role: 'assistant', content: '' })
      const ai = panel.messages.length - 1
      await createNoteStream({
        sessionId: currentSessionId.value!,
        parentMessageId: panel.parentType === 'message' ? panel.parentMessageId : null,
        parentThreadId: panel.parentType === 'note_thread' ? panel.parentThreadId : null,
        parentType: panel.parentType, selectedText: panel.selectedText,
        selectedStart: panel.selectedStart, selectedEnd: panel.selectedEnd,
        question: data.question,
      }, {
        onToken: (t) => { if (panel.messages[ai]) panel.messages[ai].content += t },
        onDone: (r: any) => {
          panel.threadId = r.threadId
          panel.messages[ai] = { id: r.messageId, role: 'assistant', content: r.content }
        },
        onError: (m) => { if (panel.messages[ai]) panel.messages[ai].content = m },
      })
      if (panel.parentType === 'message') {
        const threads = await getMessageNotes(panel.parentMessageId)
        if (threads.length > 0) messageNotes.value.set(panel.parentMessageId, threads)
      }
    } else {
      const tempU = -Date.now(); const tempA = tempU - 1
      panel.messages.push(
        { id: tempU, role: 'user', content: data.question },
        { id: tempA, role: 'assistant', content: '' },
      )
      const ai = panel.messages.length - 1
      await noteChatStream(panel.threadId, { question: data.question }, {
        onToken: (t) => { if (panel.messages[ai]) panel.messages[ai].content += t },
        onDone: (r: any) => { panel.messages[ai] = { id: r.messageId, role: 'assistant', content: r.content } },
        onError: (m) => { if (panel.messages[ai]) panel.messages[ai].content = m },
      })
    }
  } catch (e) {
    panel.messages.push({ id: -1, role: 'assistant', content: e instanceof Error ? e.message : '请求失败' })
  } finally { panel.loading = false }
}

async function onOpenNoteThread(threadId: number) {
  const detail = await getNoteThread(threadId)
  const all = detail.messages.map(m => ({ id: m.id, role: m.role as 'user' | 'assistant', content: m.content }))
  let question: string | null = detail.thread.title, msgs = all
  if (all.length > 0 && all[0].role === 'user') { question = all[0].content; msgs = all.slice(1) }
  noteStack.value.push({
    threadId: detail.thread.id, parentMessageId: detail.thread.parentMessageId ?? 0,
    parentThreadId: detail.thread.parentThreadId, parentType: detail.thread.parentType as 'message' | 'note_thread',
    selectedText: detail.thread.selectedText, selectedStart: detail.thread.selectedStart, selectedEnd: detail.thread.selectedEnd,
    question, messages: msgs, loading: false, editingMessageId: null, editContent: '',
  })
}

async function onShowNoteHistory(messageId: number) {
  const threads = messageNotes.value.get(messageId) || []
  noteThreadListThreads.value = threads
  noteThreadListMessageId.value = messageId
  noteThreadListVisible.value = true
}

async function onSelectNoteThread(threadId: number) { noteThreadListVisible.value = false; await onOpenNoteThread(threadId) }

function onCloseNotePanel(index: number) { noteStack.value = noteStack.value.slice(0, index) }

async function onEditNoteMessage(data: { index: number; messageIdx: number; content: string }) {
  const panel = noteStack.value[data.index]; if (!panel) return
  const msg = panel.messages[data.messageIdx]; if (!msg || msg.id <= 0) return
  await updateNoteMessage(msg.id, data.content)
  panel.messages[data.messageIdx] = { ...msg, content: data.content }
}

async function onDeleteNoteMessage(data: { index: number; messageIdx: number }) {
  const panel = noteStack.value[data.index]; if (!panel || !panel.threadId) return
  const msg = panel.messages[data.messageIdx]; if (!msg || msg.id <= 0) return
  await deleteNoteMessage(msg.id, panel.threadId)
  // Reload to get consistent state
  const detail = await getNoteThread(panel.threadId)
  const all = detail.messages.map(m => ({ id: m.id, role: m.role as 'user' | 'assistant', content: m.content }))
  let question: string | null = null, msgs = all
  if (all.length > 0 && all[0].role === 'user') { question = all[0].content; msgs = all.slice(1) }
  panel.question = question; panel.messages = msgs
}

async function onDeleteNoteFromHistory(threadId: number) {
  await deleteNoteThread(threadId)
  noteThreadListVisible.value = false
  if (currentSessionId.value) await loadSessionMessages(currentSessionId.value)
}

function onCreateSubNote(data: { index: number; selectedText: string; messageIdx: number }) {
  const parent = noteStack.value[data.index]; if (!parent || !parent.threadId) return
  noteStack.value.splice(data.index + 1, 0, {
    threadId: null, parentMessageId: parent.parentMessageId, parentThreadId: parent.threadId,
    parentType: 'note_thread', selectedText: data.selectedText, selectedStart: 0, selectedEnd: data.selectedText.length,
    question: null, messages: [], loading: false, editingMessageId: null, editContent: '',
  })
}

function closeContextMenu() { contextMenu.visible = false }

async function onDeleteCategory(id: number) {
  await deleteCategory(id); await loadCategories(); await loadRecentSessions()
  if (currentSessionId.value) { try { await loadSessionMessages(currentSessionId.value) } catch { /* */ } }
}

async function onUncategorizeSession(sessionId: number) {
  await categorizeSession(sessionId, { categoryId: null }); await loadRecentSessions(); await loadCategories()
}

async function onDeleteSessionFromSidebar(id: number) {
  await deleteSession(id); if (currentSessionId.value === id) newChat(); await loadRecentSessions()
}

function onLogout() { clearAuth(); router.replace('/') }
</script>
