<script setup lang="ts">
import AppHeader from '../components/layout/AppHeader.vue'
import ProjectGrid from '../components/project/ProjectGrid.vue'
import { projects } from '../data/projects'
import { getStoredUser } from '../utils/auth'

const currentUser = getStoredUser()
</script>

<template>
  <main
    v-if="currentUser"
    class="min-h-screen bg-[radial-gradient(circle_at_10%_0%,rgba(56,189,248,0.5),transparent_34%),radial-gradient(circle_at_86%_8%,rgba(168,85,247,0.24),transparent_28%),linear-gradient(135deg,#e0f2fe_0%,#f5f3ff_54%,#dbeafe_100%)] text-slate-950"
  >
    <AppHeader :user="currentUser" />
    <section class="mx-auto max-w-7xl px-5 py-8 sm:py-10">
      <ProjectGrid :projects="projects" />
    </section>
  </main>
</template>
