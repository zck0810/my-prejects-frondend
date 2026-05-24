<script setup lang="ts">
import { ref } from 'vue'
import type { UserProfile } from '../../types/user'

defineProps<{ collapsed: boolean; user: UserProfile }>()
const emit = defineEmits<{ logout: [] }>()

const showMenu = ref(false)

function toggleMenu() {
  showMenu.value = !showMenu.value
}

function onLogout() {
  showMenu.value = false
  emit('logout')
}
</script>

<template>
  <div class="relative border-t border-slate-100">
    <button
      class="w-full p-3 hover:bg-slate-50 transition-colors text-left"
      :class="collapsed ? 'flex justify-center' : ''"
      @click="toggleMenu"
    >
      <div v-if="!collapsed" class="flex items-center gap-3">
        <img
          :src="user.avatarUrl"
          :alt="user.nickname"
          class="h-8 w-8 rounded-full object-cover"
        />
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-slate-700 truncate">{{ user.nickname }}</div>
          <div class="text-xs text-slate-400 truncate">{{ user.account }}</div>
        </div>
      </div>
      <img
        v-else
        :src="user.avatarUrl"
        :alt="user.nickname"
        class="h-8 w-8 rounded-full object-cover"
        :title="user.nickname"
      />
    </button>
    <Teleport to="body">
      <div
        v-if="showMenu"
        class="fixed inset-0 z-[200]"
        @click="showMenu = false"
      >
        <div
          class="absolute bottom-14 left-4 w-48 rounded-lg border border-slate-200 bg-white shadow-xl py-1"
        >
          <div class="px-3 py-1.5 text-xs text-slate-400">
            {{ user.nickname }}
          </div>
          <button
            class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
            @click="onLogout"
          >
            <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            退出登录
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
