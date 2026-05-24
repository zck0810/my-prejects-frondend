export interface Category {
  id: number
  userId: number
  name: string
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface Session {
  id: number
  userId: number
  title: string
  categoryId: number | null
  createdAt: string
  updatedAt: string
}

export interface Message {
  id: number
  sessionId: number
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export interface ChatResult {
  sessionId: number
  messageId: number
  content: string
  sessionTitle: string
}

export interface ChatStreamMeta {
  sessionId: number
  userMessageId: number
}

export interface SessionWithMessages {
  session: Session
  messages: Message[]
  followUps: any[]
}

export interface StartSessionRequest {
  question: string
}

export interface SendChatRequest {
  sessionId: number
  question: string
}

export interface CategorizeRequest {
  categoryId: number | null
}

export interface CreateCategoryRequest {
  name: string
}

// ────────── Note types ──────────

export interface NoteThread {
  id: number
  sessionId: number
  parentMessageId: number | null
  parentThreadId: number | null
  parentType: 'message' | 'note_thread'
  selectedText: string
  selectedStart: number
  selectedEnd: number
  title: string
  createdAt: string
  updatedAt: string
}

export interface NoteChatResult {
  threadId: number
  messageId: number
  content: string
}

export interface NoteThreadDetail {
  thread: NoteThread
  messages: NoteMessage[]
}

export interface NoteMessage {
  id: number
  threadId: number
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export interface CreateNoteRequest {
  sessionId: number
  parentMessageId: number | null
  parentThreadId: number | null
  parentType: 'message' | 'note_thread'
  selectedText: string
  selectedStart: number
  selectedEnd: number
  question: string
}

export interface SendNoteChatRequest {
  question: string
}

// ────────── UI state types ──────────

export interface ContextMenuData {
  visible: boolean
  x: number
  y: number
  selectedText: string
  startOffset: number
  endOffset: number
  messageId: number
  parentType: 'message' | 'note_thread'
  parentThreadId: number | null
}

export interface NotePanelData {
  threadId: number | null
  parentMessageId: number
  parentThreadId: number | null
  parentType: 'message' | 'note_thread'
  selectedText: string
  selectedStart: number
  selectedEnd: number
  question: string | null  // null means not yet asked
  messages: Array<{ id: number; role: 'user' | 'assistant'; content: string }>
  loading: boolean
  editingMessageId: number | null
  editContent: string
}
