<script setup lang="ts">
import { ref } from 'vue'
import type { Category, Session } from '../../types/deepstudy'

defineProps<{
  sessions: Session[]
  categories: Category[]
  currentSessionId: number | null
}>()

const emit = defineEmits<{
  selectSession: [id: number]
  categorize: [data: { sessionId: number; categoryId: number }]
  deleteSession: [id: number]
}>()

const menuSessionId = ref<number | null>(null)
const menuPosition = ref({ x: 0, y: 0 })
const showMenu = ref(false)

function openMenu(event: MouseEvent, sessionId: number) {
  event.stopPropagation()
  menuSessionId.value = sessionId
  menuPosition.value = { x: event.clientX, y: event.clientY }
  showMenu.value = true
}

function closeMenu() {
  menuSessionId.value = null
  showMenu.value = false
}

function onCategorize(categoryId: number) {
  if (menuSessionId.value != null) {
    emit('categorize', { sessionId: menuSessionId.value, categoryId })
  }
  closeMenu()
}

function onDelete() {
  if (menuSessionId.value != null) {
    emit('deleteSession', menuSessionId.value)
  }
  closeMenu()
}

function onClickSession(sessionId: number) {
  emit('selectSession', sessionId)
}
</script>

<template>
  <div class="px-3 py-2">
    <div class="mb-1 px-2">
      <span class="text-xs font-medium text-slate-400 uppercase tracking-wider">最近聊天</span>
    </div>
    <div v-if="sessions.length === 0" class="px-3 py-1 text-xs text-slate-400">
      暂无最近聊天
    </div>
    <div v-for="session in sessions" :key="session.id" class="relative group">
      <button
        class="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors text-left"
        :class="{ 'bg-sky-50 text-sky-700': currentSessionId === session.id }"
        @click="onClickSession(session.id)"
      >
        <svg class="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        <span class="truncate flex-1">{{ session.title }}</span>
        <button
          class="invisible group-hover:visible rounded p-0.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200"
          @click="openMenu($event, session.id)"
        >
          <svg class="h-3 w-3" fill="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
          </svg>
        </button>
      </button>
    </div>

    <Teleport to="body">
      <div v-if="showMenu" class="fixed inset-0 z-50" @click="closeMenu">
        <div
          class="absolute rounded-lg border border-slate-200 bg-white shadow-xl py-1 min-w-[140px]"
          :style="{ left: menuPosition.x + 'px', top: menuPosition.y + 'px' }"
        >
          <div class="px-3 py-1 text-xs text-slate-400">归类到</div>
          <button
            v-for="cat in categories"
            :key="cat.id"
            class="block w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-sky-50 transition-colors"
            @click.stop="onCategorize(cat.id)"
          >
            {{ cat.name }}
          </button>
          <div v-if="categories.length === 0" class="px-3 py-1.5 text-xs text-slate-400">
            暂无分类，请先创建
          </div>
          <div class="border-t border-slate-100 mt-1 pt-1">
            <button
              class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
              @click.stop="onDelete"
            >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              删除对话
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
