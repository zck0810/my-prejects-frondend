<template>
  <div class="mx-auto w-full max-w-3xl">
    <div class="rounded-[28px] border border-slate-200 bg-white px-4 py-3 shadow-[0_8px_30px_rgba(15,23,42,0.08)] transition focus-within:border-slate-300 focus-within:shadow-[0_12px_38px_rgba(15,23,42,0.12)]">
      <textarea ref="textareaRef" v-model="question" rows="1" :placeholder="centered ? '输入你想学习的问题' : '继续输入问题'" :disabled="sending"
        class="max-h-[180px] min-h-10 w-full resize-none bg-transparent px-1 py-2 text-[15px] leading-6 text-slate-900 outline-none placeholder:text-slate-400 disabled:opacity-60"
        @input="resizeTextarea" @keydown="onKeydown" />
      <div class="mt-2 flex items-center justify-end">
        <button :disabled="sending || !question.trim()"
          class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          type="button" @click="onSubmit">
          <svg v-if="!sending" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" d="M12 19V5m0 0-6 6m6-6 6 6" /></svg>
          <svg v-else class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" /><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'

const props = defineProps<{ sending: boolean; centered: boolean }>()
const emit = defineEmits<{ send: [question: string] }>()

const question = ref('')
const textareaRef = ref<HTMLTextAreaElement | null>(null)

function onSubmit() { const q = question.value.trim(); if (!q || props.sending) return; emit('send', q); question.value = ''; resizeTextarea() }
function onKeydown(e: KeyboardEvent) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSubmit() } }
function resizeTextarea() { nextTick(() => { const t = textareaRef.value; if (!t) return; t.style.height = 'auto'; t.style.height = `${Math.min(t.scrollHeight, 180)}px` }) }
</script>
