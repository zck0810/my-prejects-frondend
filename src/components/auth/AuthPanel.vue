<script setup lang="ts">
import { computed, ref } from 'vue'
import { loginUser, registerUser } from '../../api/user'
import { saveAuth } from '../../utils/auth'

const emit = defineEmits<{
  loggedIn: []
}>()

const activeMode = ref<'login' | 'register'>('login')
const account = ref('')
const nickname = ref('')
const password = ref('')
const message = ref('')
const loading = ref(false)

const isLogin = computed(() => activeMode.value === 'login')
const titleText = computed(() => (isLogin.value ? '欢迎回来' : '创建账号'))
const submitText = computed(() => (isLogin.value ? '登录' : '注册并登录'))

async function submit() {
  message.value = ''
  loading.value = true

  try {
    if (!isLogin.value) {
      await registerUser({
        account: account.value,
        nickname: nickname.value,
        password: password.value,
      })
    }

    const result = await loginUser({
      account: account.value,
      password: password.value,
    })
    saveAuth(result.token, result.user)
    emit('loggedIn')
  } catch (error) {
    message.value = error instanceof Error ? error.message : '请求失败'
  } finally {
    loading.value = false
  }
}

function switchMode(mode: 'login' | 'register') {
  activeMode.value = mode
  message.value = ''
}
</script>

<template>
  <section class="w-full max-w-md rounded-[8px] border border-sky-100 bg-white p-6 shadow-2xl shadow-sky-200/50 sm:p-8">
    <div class="mb-8 inline-flex rounded-[8px] bg-sky-50 p-1">
      <button
        class="rounded-[6px] px-5 py-2 text-sm font-semibold transition"
        :class="isLogin ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500 hover:text-sky-700'"
        type="button"
        @click="switchMode('login')"
      >
        登录
      </button>
      <button
        class="rounded-[6px] px-5 py-2 text-sm font-semibold transition"
        :class="!isLogin ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500 hover:text-sky-700'"
        type="button"
        @click="switchMode('register')"
      >
        注册
      </button>
    </div>

    <h1 class="text-3xl font-semibold text-slate-950">{{ titleText }}</h1>

    <form class="mt-8 space-y-5" @submit.prevent="submit">
      <label class="block">
        <span class="mb-2 block text-sm font-medium text-slate-600">账号</span>
        <input
          v-model.trim="account"
          class="h-12 w-full rounded-[8px] border border-sky-100 bg-sky-50/60 px-4 text-base outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
          placeholder="手机号或邮箱"
          required
          type="text"
        />
      </label>

      <label v-if="!isLogin" class="block">
        <span class="mb-2 block text-sm font-medium text-slate-600">昵称</span>
        <input
          v-model.trim="nickname"
          class="h-12 w-full rounded-[8px] border border-sky-100 bg-sky-50/60 px-4 text-base outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
          placeholder="你的展示昵称"
          required
          type="text"
        />
      </label>

      <label class="block">
        <span class="mb-2 block text-sm font-medium text-slate-600">密码</span>
        <input
          v-model="password"
          class="h-12 w-full rounded-[8px] border border-sky-100 bg-sky-50/60 px-4 text-base outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
          placeholder="至少 6 位"
          required
          type="password"
        />
      </label>

      <p v-if="message" class="rounded-[8px] border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
        {{ message }}
      </p>

      <button
        class="h-12 w-full rounded-[8px] bg-sky-500 px-5 text-base font-semibold text-white shadow-lg shadow-sky-200 transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="loading"
        type="submit"
      >
        {{ loading ? '提交中...' : submitText }}
      </button>
    </form>
  </section>
</template>
