<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div v-if="visible" class="fixed inset-0 z-[300] flex items-start justify-center pt-[15vh] bg-black/30 backdrop-blur-sm" @click.self="emit('close')">
        <div class="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
          <div class="flex items-center gap-3 px-4 py-3 border-b border-slate-100">
            <svg class="h-4 w-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input v-model="keyword" type="text" placeholder="搜索聊天标题或内容..." class="flex-1 bg-transparent text-sm outline-none text-slate-800 placeholder:text-slate-400" @input="onInput" @keyup.escape="emit('close')" />
            <button class="text-slate-400 hover:text-slate-600" @click="emit('close')">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <div class="max-h-[360px] overflow-y-auto p-2">
            <div v-if="!keyword.trim()" class="px-2 py-1 mb-1"><span class="text-xs font-medium text-slate-400 uppercase tracking-wider">最近聊天</span></div>
            <div v-if="results.length === 0 && keyword.trim()" class="px-4 py-8 text-center text-sm text-slate-400">未找到匹配的聊天记录</div>
            <button v-for="session in (keyword.trim() ? results : recentSessions)" :key="session.id"
              class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
              :class="{ 'bg-sky-50 text-sky-700': currentSessionId === session.id }" @click="selectAndClose(session.id)">
              <svg class="h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
              <div class="flex-1 min-w-0"><div class="truncate">{{ session.title }}</div><div class="text-xs text-slate-400 mt-0.5">{{ session.updatedAt?.slice(0, 10) }}</div></div>
            </button>
            <div v-if="!keyword.trim() && recentSessions.length === 0" class="px-4 py-8 text-center text-sm text-slate-400">暂无聊天记录</div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Session } from '../../types/deepstudy'

const props = defineProps<{ visible: boolean; recentSessions: Session[]; currentSessionId: number | null }>()
const emit = defineEmits<{ close: []; search: [keyword: string]; selectSession: [id: number] }>()

const keyword = ref(''); const results = ref<Session[]>([])
watch(() => props.visible, (v) => { if (v) { keyword.value = ''; results.value = [] } })

let searchTimer: ReturnType<typeof setTimeout> | null = null
function onInput() { if (searchTimer) clearTimeout(searchTimer); const kw = keyword.value.trim(); if (!kw) { results.value = []; return }; searchTimer = setTimeout(() => emit('search', kw), 300) }
function updateResults(s: Session[]) { results.value = s }
function selectAndClose(id: number) { emit('selectSession', id); emit('close') }
defineExpose({ updateResults })
</script>

<style scoped>
.dialog-enter-active, .dialog-leave-active { transition: opacity 200ms ease; }
.dialog-enter-active > div, .dialog-leave-active > div { transition: transform 200ms ease; }
.dialog-enter-from, .dialog-leave-to { opacity: 0; }
.dialog-enter-from > div { transform: scale(0.96) translateY(-8px); }
.dialog-leave-to > div { transform: scale(0.96) translateY(-8px); }
</style>
