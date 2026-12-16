<script>
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  onMount(() => {
    // 로컬 스토리지에서 사용자 정보 제거
    localStorage.removeItem('user');

    // 로그인 페이지로 리다이렉트
    goto('/login');
  });
</script>

<!-- 로그아웃 처리 중 표시 -->
<div class="wrap" role="status">
  <i class="sp" aria-hidden="true"></i>
  <p>로그아웃 중...</p>
</div>

<style>
  .wrap { height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; background: var(--bg-sub); }
  .sp { width: 22px; height: 22px; border-radius: 50%; border: 2.5px solid var(--border-strong); border-top-color: var(--text); animation: spin .75s linear infinite; }
  @keyframes spin { to { rotate: 360deg; } }
  p { margin: 0; font-size: 13px; color: var(--text-3); }
</style>
