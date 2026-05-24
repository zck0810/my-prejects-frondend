<script setup lang="ts">
import { useRouter } from 'vue-router'
import AuthPanel from '../components/auth/AuthPanel.vue'

const router = useRouter()

function handleLoggedIn() {
  router.replace('/home')
}
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#e0f2fe_0%,#f5f3ff_58%,#dbeafe_100%)] px-5 py-8 text-slate-950">
    <AuthPanel @logged-in="handleLoggedIn" />
  </main>
</template>
