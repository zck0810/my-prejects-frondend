<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { UserProfile } from '../../types/user'
import { clearAuth } from '../../utils/auth'

const props = defineProps<{
  user: UserProfile
}>()

const router = useRouter()
const menuOpen = ref(false)
const avatarText = computed(() => props.user.nickname.slice(0, 1).toUpperCase() || '云')

function logout() {
  clearAuth()
  menuOpen.value = false
  router.replace('/')
}
</script>

<template>
  <header class="sticky top-0 z-20 border-b border-indigo-300/45 bg-[linear-gradient(90deg,rgba(56,189,248,0.94),rgba(129,140,248,0.9),rgba(167,139,250,0.88))] px-2 py-2.5 shadow-md shadow-indigo-300/25 backdrop-blur sm:px-3">
    <div class="flex w-full items-center justify-between gap-4">
      <RouterLink class="text-lg font-semibold text-sky-950 drop-shadow-[0_1px_0_rgba(255,255,255,0.35)] sm:text-xl" to="/home">
        云淡风轻的项目展示台
      </RouterLink>

      <div class="relative">
        <button
          class="flex h-10 w-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#0284c7,#4f46e5)] text-sm font-bold text-white shadow-lg shadow-indigo-400/35 transition hover:brightness-105"
          type="button"
          @click="menuOpen = !menuOpen"
        >
          {{ avatarText }}
        </button>
        <div
          v-if="menuOpen"
          class="absolute right-0 mt-3 w-44 rounded-[8px] border border-sky-100 bg-white p-2 shadow-xl shadow-sky-200/50"
        >
          <div class="px-3 py-2 text-sm text-slate-500">{{ user.nickname }}</div>
          <button
            class="w-full rounded-[6px] px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-sky-50 hover:text-sky-700"
            type="button"
            @click="logout"
          >
            退出登录
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
