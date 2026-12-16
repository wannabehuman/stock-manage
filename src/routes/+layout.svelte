<script>
  import Logo from '$lib/ui/Logo.svelte';
  import '../app.css';
  import { page } from '$app/stores';
  import Sidebar from '$lib/ui/Sidebar.svelte';
  import ToastHost from '$lib/ui/ToastHost.svelte';
  import { fly } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import { beforeNavigate } from '$app/navigation';

  let isAuthenticated = false;
  let currentUser = null;
  let isInitialized = false;

  // 로그인이 필요 없는 페이지들
  const publicRoutes = ['/login', '/logout'];

  function checkAuthentication() {
    if (typeof window === 'undefined') return false;

    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        currentUser = JSON.parse(userStr);
        isAuthenticated = true;
        return true;
      } catch (e) {
        localStorage.removeItem('user');
        isAuthenticated = false;
        return false;
      }
    } else {
      currentUser = null;
      isAuthenticated = false;
      return false;
    }
  }

  // 네비게이션 전에 인증 체크
  beforeNavigate(({ to, cancel }) => {
    if (!isInitialized || !to) return;

    const isPublic = publicRoutes.includes(to.url.pathname);
    const authenticated = checkAuthentication();

    // 비공개 페이지인데 인증되지 않은 경우
    if (!isPublic && !authenticated) {
      cancel();
      goto('/login');
    }
    // 로그인 페이지인데 이미 인증된 경우
    else if (to.url.pathname === '/login' && authenticated) {
      cancel();
      goto('/');
    }
  });

  onMount(() => {
    const authenticated = checkAuthentication();
    const currentPath = $page.url.pathname;
    const isPublic = publicRoutes.includes(currentPath);

    // 인증이 필요한 페이지인데 인증되지 않은 경우
    if (!isPublic && !authenticated) {
      goto('/login').then(() => {
        isInitialized = true;
      });
    }
    // 로그인 페이지인데 이미 인증된 경우
    else if (currentPath === '/login' && authenticated) {
      goto('/').then(() => {
        isInitialized = true;
      });
    }
    // 그 외의 경우 (공개 페이지이거나, 인증된 사용자가 비공개 페이지 접근)
    else {
      isInitialized = true;
    }
  });
</script>

<ToastHost />

{#if !isInitialized}
  <div class="boot" aria-busy="true"><span class="mk"><Logo height={44} /></span></div>
{:else if publicRoutes.includes($page.url.pathname)}
  <slot />
{:else}
  <div class="app">
    <Sidebar user={currentUser} />
    <main>
      {#key $page.url.pathname}
        <div class="view" in:fly={{ y: 8, duration: 280, easing: cubicOut }}>
          <slot />
        </div>
      {/key}
    </main>
  </div>
{/if}

<style>
  .app { display: flex; height: 100vh; background: var(--bg-sub); }
  main { flex: 1; min-width: 0; display: flex; flex-direction: column; background: var(--bg); }
  .view { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .boot { height: 100vh; display: grid; place-items: center; background: var(--bg-sub); }
  .boot .mk { display: block; animation: boot 1.2s var(--ux-ease) infinite; }
  @keyframes boot { 50% { transform: scale(.88); opacity: .6; } }
</style>
