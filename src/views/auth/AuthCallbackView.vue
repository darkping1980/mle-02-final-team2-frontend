<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '@/supabase'

const router = useRouter()
const failed = ref(false)

// 구글 로그인 후 돌아오는 화면. 세션이 만들어졌으면 메인으로 보낸다.
onMounted(async () => {
  // 1. PKCE 코드 교환은 클라이언트 초기화가 처리하므로 끝날 때까지 기다린다.
  const { error: initError } = await supabase.auth.initialize()
  // 2. 세션을 확인한다.
  const { data, error } = await supabase.auth.getSession()
  if (data?.session) {
    // 뒤로 가기로 콜백 주소에 다시 들어오지 않도록 replace 를 쓴다.
    router.replace({ name: 'Main' })
    return
  }
  console.error('로그인 콜백 오류:', (initError || error)?.message ?? '세션이 없습니다.')
  failed.value = true
})
</script>

<template>
  <section class="callback">
    <template v-if="failed">
      <p>로그인하지 못했습니다. 다시 시도해 주세요.</p>
      <router-link to="/main">메인으로 이동</router-link>
    </template>
    <p v-else>로그인 처리 중입니다...</p>
  </section>
</template>

<style scoped>
.callback {
  text-align: center;
  padding: 60px 0;
}
</style>
