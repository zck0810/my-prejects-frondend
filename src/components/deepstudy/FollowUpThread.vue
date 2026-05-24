<script setup lang="ts">
import type { FollowUpNode } from '../../types/deepstudy'

defineProps<{
  nodes: FollowUpNode[]
  annotatedTexts: Map<string, { followUpId: number; messageId: number; start: number; end: number }>
}>()

defineEmits<{
  openNode: [node: FollowUpNode]
}>()
</script>

<template>
  <div v-for="node in nodes" :key="node.id" class="border-l-2 border-sky-200 ml-2 pl-3 space-y-2">
    <div class="flex justify-end">
      <div class="rounded-lg px-3 py-1.5 text-xs bg-sky-500/10 text-sky-700">
        <span class="font-medium">追问:</span> {{ node.question }}
      </div>
    </div>
    <div v-if="node.answer" class="flex justify-start">
      <div
        class="rounded-lg px-3 py-1.5 text-xs bg-slate-100 text-slate-700 cursor-pointer hover:bg-sky-50"
        @click="$emit('openNode', node)"
      >
        <div class="text-sky-500 text-xs mb-1">"{{ node.selectedText }}"</div>
        {{ node.answer.length > 150 ? node.answer.slice(0, 150) + '...' : node.answer }}
      </div>
    </div>
    <FollowUpThread
      v-if="node.children?.length"
      :nodes="node.children"
      :annotated-texts="annotatedTexts"
      @open-node="$emit('openNode', $event)"
    />
  </div>
</template>
