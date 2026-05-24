<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { ProjectCard } from '../../types/project'

defineProps<{
  projects: ProjectCard[]
}>()

const router = useRouter()

function openProject(project: ProjectCard) {
  if (!project.route) {
    return
  }

  const target = router.resolve(project.route)
  window.open(target.href, '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    <article
      v-for="project in projects"
      :key="`${project.name}-${project.image}`"
      class="group relative aspect-[16/10] overflow-hidden rounded-[8px] border border-white/70 bg-sky-200/60 shadow-[0_18px_35px_rgba(14,116,144,0.2),inset_0_1px_0_rgba(255,255,255,0.82)] ring-1 ring-sky-300/30 transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_48px_rgba(79,70,229,0.28),inset_0_1px_0_rgba(255,255,255,0.9)]"
    >
      <div class="absolute inset-0 bg-[linear-gradient(135deg,rgba(14,165,233,0.48),rgba(37,99,235,0.26)_48%,rgba(126,34,206,0.24))]" />
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(255,255,255,0.45),transparent_34%),linear-gradient(145deg,rgba(3,105,161,0.14),rgba(88,28,135,0.2))]" />
      <div class="absolute inset-x-0 top-0 h-1/2 bg-white/16" />
      <div class="absolute inset-0 bg-[linear-gradient(135deg,rgba(14,165,233,0.38),rgba(59,130,246,0.28)_48%,rgba(147,51,234,0.3))] opacity-0 transition duration-300 group-hover:opacity-100" />

      <div class="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <h2 class="max-w-full text-2xl font-semibold leading-tight text-sky-950 drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
          {{ project.name }}
        </h2>
        <p class="mt-2 text-sm font-medium text-slate-700/90">
          {{ project.description }}
        </p>
        <button
          class="mt-5 translate-y-2 rounded-[8px] bg-white/88 px-5 py-2 text-sm font-semibold text-sky-700 opacity-0 shadow-xl shadow-slate-500/20 backdrop-blur transition group-hover:translate-y-0 group-hover:opacity-100 hover:bg-sky-50 disabled:cursor-not-allowed disabled:text-slate-400"
          :disabled="!project.route"
          type="button"
          @click="openProject(project)"
        >
          {{ project.route ? '立即体验' : '开发中' }}
        </button>
      </div>
    </article>
  </div>
</template>
