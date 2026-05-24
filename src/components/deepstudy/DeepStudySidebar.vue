<script setup lang="ts">
import SidebarLogo from './SidebarLogo.vue'
import SidebarActions from './SidebarActions.vue'
import CategoryList from './CategoryList.vue'
import RecentChatList from './RecentChatList.vue'
import UserProfilePanel from './UserProfilePanel.vue'
import type { Category, Session } from '../../types/deepstudy'
import type { UserProfile } from '../../types/user'

defineProps<{
  collapsed: boolean
  categories: Category[]
  recentSessions: Session[]
  currentSessionId: number | null
  user: UserProfile
}>()

const emit = defineEmits<{
  toggleCollapse: []
  newChat: []
  openSearch: []
  selectSession: [id: number]
  categorizeSession: [data: { sessionId: number; categoryId: number }]
  createCategory: [name: string]
  deleteCategory: [id: number]
  deleteSession: [id: number]
  uncategorizeSession: [sessionId: number]
  logout: []
}>()
</script>

<template>
  <aside
    class="flex h-full flex-col border-r border-slate-200 bg-white transition-all duration-300"
    :class="collapsed ? 'w-[64px]' : 'w-[280px]'"
  >
    <SidebarLogo :collapsed="collapsed" @toggle="emit('toggleCollapse')" />
    <SidebarActions
      :collapsed="collapsed"
      @new-chat="emit('newChat')"
      @open-search="emit('openSearch')"
    />
    <div v-if="!collapsed" class="flex-1 overflow-y-auto">
      <CategoryList
        :categories="categories"
        :current-session-id="currentSessionId"
        @select-session="emit('selectSession', $event)"
        @create-category="emit('createCategory', $event)"
        @delete-category="emit('deleteCategory', $event)"
        @delete-session="emit('deleteSession', $event)"
        @uncategorize-session="emit('uncategorizeSession', $event)"
      />
      <RecentChatList
        :sessions="recentSessions"
        :categories="categories"
        :current-session-id="currentSessionId"
        @select-session="emit('selectSession', $event)"
        @categorize="emit('categorizeSession', $event)"
        @delete-session="emit('deleteSession', $event)"
      />
    </div>
    <UserProfilePanel :collapsed="collapsed" :user="user" @logout="emit('logout')" />
  </aside>
</template>
