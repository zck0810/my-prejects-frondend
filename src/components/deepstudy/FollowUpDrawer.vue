<script setup lang="ts">
import FollowUpPanel from './FollowUpPanel.vue'
import type { FollowUpPanelData } from '../../types/deepstudy'

defineProps<{
  stack: FollowUpPanelData[]
  annotatedTexts: Map<string, { followUpId: number; messageId: number; start: number; end: number }>
}>()

const emit = defineEmits<{
  close: [index: number]
  sendFollowUp: [data: { index: number; question: string }]
  openAnnotation: [data: { messageId: number; start: number; end: number }]
  openFollowUpMenu: [data: any]
}>()
</script>

<template>
  <div v-if="stack.length > 0" class="flex flex-row-reverse">
    <TransitionGroup name="panel">
      <div
        v-for="(panel, index) in stack"
        :key="'panel-' + (panel.followUpId ?? 'new-' + index)"
        class="w-[400px] max-w-[90vw] border-l border-slate-200 bg-white"
        :style="{ zIndex: index + 1 }"
      >
        <FollowUpPanel
          :panel="panel"
          :index="index"
          :total="stack.length"
          :annotated-texts="annotatedTexts"
          @close="emit('close', index)"
          @send="emit('sendFollowUp', { index, question: $event })"
          @open-annotation="emit('openAnnotation', $event)"
          @open-follow-up-menu="emit('openFollowUpMenu', $event)"
        />
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.panel-enter-active,
.panel-leave-active {
  transition: all 300ms ease;
}
.panel-enter-from {
  transform: translateX(100%);
  opacity: 0;
}
.panel-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
