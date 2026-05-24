<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { Category, Session } from '../../types/deepstudy'
import { getCategorySessions } from '../../api/deepstudy'

defineProps<{
  categories: Category[]
  currentSessionId: number | null
}>()

const emit = defineEmits<{
  selectSession: [id: number]
  createCategory: [name: string]
  deleteCategory: [id: number]
  deleteSession: [id: number]
  uncategorizeSession: [sessionId: number]
}>()

const categoryExpanded = ref(true)
const expandedCategories = ref<Set<number>>(new Set())
const categorySessions = reactive<Record<number, Session[]>>({})
const showNewCategoryInput = ref(false)
const newCategoryName = ref('')

function toggleCategorySection() {
  categoryExpanded.value = !categoryExpanded.value
}

async function toggleCategory(categoryId: number) {
  if (expandedCategories.value.has(categoryId)) {
    expandedCategories.value.delete(categoryId)
  } else {
    expandedCategories.value.add(categoryId)
    try {
      categorySessions[categoryId] = await getCategorySessions(categoryId)
    } catch {
      categorySessions[categoryId] = []
    }
  }
}

function submitNewCategory() {
  const name = newCategoryName.value.trim()
  newCategoryName.value = ''
  showNewCategoryInput.value = false
  if (name) {
    emit('createCategory', name)
  }
}

function onDeleteCategory(categoryId: number) {
  emit('deleteCategory', categoryId)
}

function onDeleteSession(sessionId: number) {
  emit('deleteSession', sessionId)
}

function onUncategorizeSession(sessionId: number, categoryId: number) {
  // optimistic local removal
  if (categorySessions[categoryId]) {
    categorySessions[categoryId] = categorySessions[categoryId].filter(s => s.id !== sessionId)
  }
  emit('uncategorizeSession', sessionId)
}
</script>

<template>
  <div class="px-3 py-2">
    <!-- Category section header -->
    <button
      class="flex w-full items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 transition-colors"
      @click="toggleCategorySection"
    >
      <svg
        class="h-3 w-3 text-slate-400 transition-transform shrink-0"
        :class="{ 'rotate-90': categoryExpanded }"
        fill="none" stroke="currentColor" viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
      </svg>
      <span class="text-xs font-medium text-slate-400 uppercase tracking-wider">分类</span>
    </button>

    <div v-if="categoryExpanded" class="ml-4 space-y-0.5">
      <!-- New category button -->
      <button
        class="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100 transition-colors"
        @click="showNewCategoryInput = true"
      >
        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        新分类
      </button>
      <div v-if="showNewCategoryInput" class="px-3 py-1">
        <input
          v-model="newCategoryName"
          type="text"
          placeholder="分类名称"
          class="w-full rounded-md border border-sky-300 px-2 py-1 text-xs outline-none focus:border-sky-500"
          @keyup.enter="submitNewCategory"
          @blur="submitNewCategory"
        />
      </div>

      <!-- Category items -->
      <div v-for="cat in categories" :key="cat.id" class="group/cat">
        <div class="flex items-center gap-0.5 rounded-lg hover:bg-slate-100 pr-1">
          <button
            class="flex flex-1 items-center gap-1 px-3 py-1.5 text-sm text-slate-700 text-left min-w-0"
            @click="toggleCategory(cat.id)"
          >
            <svg
              class="h-3 w-3 text-slate-400 transition-transform shrink-0"
              :class="{ 'rotate-90': expandedCategories.has(cat.id) }"
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
            <svg class="h-3.5 w-3.5 text-amber-500 shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
            </svg>
            <span class="truncate flex-1">{{ cat.name }}</span>
          </button>
          <button
            class="invisible group-hover/cat:visible rounded p-0.5 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="删除分类"
            @click.stop="onDeleteCategory(cat.id)"
          >
            <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>

        <!-- Sessions under this category -->
        <div v-if="expandedCategories.has(cat.id)" class="ml-4 space-y-0.5">
          <div v-if="!categorySessions[cat.id]" class="px-3 py-1 text-xs text-slate-400">
            加载中...
          </div>
          <div v-else-if="categorySessions[cat.id].length === 0" class="px-3 py-1 text-xs text-slate-400">
            暂无会话
          </div>
          <div
            v-for="session in categorySessions[cat.id]"
            :key="session.id"
            class="relative group/sess flex items-center gap-0.5 rounded-lg hover:bg-sky-50 pr-1"
            :class="{ 'bg-sky-50 text-sky-700': currentSessionId === session.id }"
          >
            <button
              class="flex flex-1 items-center gap-2 px-3 py-1.5 text-sm text-slate-700 text-left min-w-0"
              :class="{ 'text-sky-700': currentSessionId === session.id }"
              @click="emit('selectSession', session.id)"
            >
              <svg class="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <span class="truncate flex-1">{{ session.title }}</span>
            </button>
            <button
              class="invisible group-hover/sess:visible rounded p-0.5 text-slate-400 hover:text-sky-500 hover:bg-sky-50 transition-colors"
              title="移出归类"
              @click.stop="onUncategorizeSession(session.id, cat.id)"
            >
              <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </button>
            <button
              class="invisible group-hover/sess:visible rounded p-0.5 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              title="删除会话"
              @click.stop="onDeleteSession(session.id)"
            >
              <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
