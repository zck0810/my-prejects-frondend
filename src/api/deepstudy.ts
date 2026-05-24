import request from '../request'
import { getToken } from '../utils/auth'
import type {
  Category,
  ChatResult,
  ChatStreamMeta,
  CategorizeRequest,
  CreateCategoryRequest,
  CreateNoteRequest,
  NoteChatResult,
  NoteThread,
  NoteThreadDetail,
  SendChatRequest,
  SendNoteChatRequest,
  Session,
  SessionWithMessages,
  StartSessionRequest,
} from '../types/deepstudy'

interface StreamHandlers {
  onMeta?: (meta: ChatStreamMeta) => void
  onToken?: (token: string) => void
  onDone?: (result: ChatResult | NoteChatResult) => void
  onError?: (message: string) => void
}

// ────────── Session ──────────

export function startSession(data: StartSessionRequest) {
  return request.post<StartSessionRequest, ChatResult>('/deepstudy/sessions/start', data)
}

export function startSessionStream(data: StartSessionRequest, handlers: StreamHandlers) {
  return streamPost('/api/deepstudy/sessions/start/stream', data, handlers)
}

export function listSessions() {
  return request.get<never, Session[]>('/deepstudy/sessions')
}

export function searchSessions(keyword: string) {
  return request.get<never, Session[]>('/deepstudy/sessions/search', { params: { keyword } })
}

export function getSessionMessages(id: number) {
  return request.get<never, SessionWithMessages>(`/deepstudy/sessions/${id}/messages`)
}

export function categorizeSession(id: number, data: CategorizeRequest) {
  return request.put<CategorizeRequest, void>(`/deepstudy/sessions/${id}/category`, data)
}

export function deleteSession(id: number) {
  return request.delete<never, void>(`/deepstudy/sessions/${id}`)
}

// ────────── Chat ──────────

export function sendChat(data: SendChatRequest) {
  return request.post<SendChatRequest, ChatResult>('/deepstudy/chat', data)
}

export function sendChatStream(data: SendChatRequest, handlers: StreamHandlers) {
  return streamPost('/api/deepstudy/chat/stream', data, handlers)
}

export function updateMessage(id: number, content: string) {
  return request.put<{ content: string }, void>(`/deepstudy/messages/${id}`, { content })
}

export function deleteMessage(id: number, sessionId: number) {
  return request.delete<never, void>(`/deepstudy/messages/${id}`, { params: { sessionId } })
}

// ────────── Note ──────────

export function createNote(data: CreateNoteRequest) {
  return request.post<CreateNoteRequest, NoteChatResult>('/deepstudy/notes', data, { timeout: 120000 })
}

export function createNoteStream(data: CreateNoteRequest, handlers: StreamHandlers) {
  return streamPost('/api/deepstudy/notes/stream', data, handlers)
}

export function getMessageNotes(messageId: number) {
  return request.get<never, NoteThread[]>(`/deepstudy/messages/${messageId}/notes`)
}

export function getNoteThread(threadId: number) {
  return request.get<never, NoteThreadDetail>(`/deepstudy/notes/${threadId}`)
}

export function noteChat(threadId: number, data: SendNoteChatRequest) {
  return request.post<SendNoteChatRequest, NoteChatResult>(`/deepstudy/notes/${threadId}/chat`, data, { timeout: 120000 })
}

export function noteChatStream(threadId: number, data: SendNoteChatRequest, handlers: StreamHandlers) {
  return streamPost(`/api/deepstudy/notes/${threadId}/chat/stream`, data, handlers)
}

export function deleteNoteThread(threadId: number) {
  return request.delete<never, void>(`/deepstudy/notes/${threadId}`)
}

export function updateNoteMessage(id: number, content: string) {
  return request.put<{ content: string }, void>(`/deepstudy/note-messages/${id}`, { content })
}

export function deleteNoteMessage(id: number, threadId: number) {
  return request.delete<never, void>(`/deepstudy/note-messages/${id}`, { params: { threadId } })
}

// ────────── Category ──────────

export function createCategory(data: CreateCategoryRequest) {
  return request.post<CreateCategoryRequest, Category>('/deepstudy/categories', data)
}

export function listCategories() {
  return request.get<never, Category[]>('/deepstudy/categories')
}

export function renameCategory(id: number, data: CreateCategoryRequest) {
  return request.put<CreateCategoryRequest, void>(`/deepstudy/categories/${id}`, data)
}

export function deleteCategory(id: number) {
  return request.delete<never, void>(`/deepstudy/categories/${id}`)
}

export function getCategorySessions(id: number) {
  return request.get<never, Session[]>(`/deepstudy/categories/${id}/sessions`)
}

// ────────── SSE ──────────

async function streamPost(url: string, body: unknown, handlers: StreamHandlers) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    body: JSON.stringify(body),
  })

  if (!response.ok || !response.body) {
    throw new Error('服务暂时不可用')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    const events = buffer.split(/\r?\n\r?\n/)
    buffer = events.pop() || ''
    for (const eventText of events) {
      handleSseEvent(eventText, handlers)
    }
  }

  if (buffer.trim()) {
    handleSseEvent(buffer, handlers)
  }
}

function handleSseEvent(raw: string, handlers: StreamHandlers) {
  const lines = raw.split(/\r?\n/)
  let event = 'message'
  const dataLines: string[] = []

  for (const line of lines) {
    if (line.startsWith('event:')) {
      event = line.slice(6).trim()
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).replace(/^ /, ''))
    }
  }

  const data = dataLines.join('\n')
  if (!data) return

  if (event === 'meta') {
    handlers.onMeta?.(JSON.parse(data) as ChatStreamMeta)
  } else if (event === 'token') {
    handlers.onToken?.(data)
  } else if (event === 'done') {
    handlers.onDone?.(JSON.parse(data) as ChatResult)
  } else if (event === 'error') {
    handlers.onError?.(data)
  }
}
