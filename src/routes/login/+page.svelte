<!-- Lucian UX/UI Prompt #438 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#438 -->
<!-- Lucian UX/UI Prompt #062 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#062 -->
<!-- Lucian UX/UI Prompt #403 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#403 -->
<script>
  import Logo from '$lib/ui/Logo.svelte';
  import { X } from '@lucide/svelte';
  import { goto } from '$app/navigation';
  import { onMount, onDestroy } from 'svelte';

  // 로그인 폼 데이터
  let loginData = {
    username: '',
    password: '',
    rememberMe: false
  };

  // 회원가입 폼 데이터
  let signupData = {
    userId: '',
    username: '',
    email: '',
    password: '',
    passwordConfirm: ''
  };

  // 상태 관리
  let loading = false;
  let showPassword = false;
  let errorMessage = '';
  let validationErrors = {};
  let signupModal = false;
  let signupLoading = false;
  let signupErrorMessage = '';
  let signupValidationErrors = {};
  let showSignupPassword = false;
  let showSignupPasswordConfirm = false;

  // 버튼 상태 (Lucian #438): idle → busy(동그라미로 줄며 회전) → ok(체크) / 실패 시 idle 로 다시 늘어남
  let btnState = 'idle';
  let btnDown = false;
  let btnGrow = false;
  let growTimer = 0;
  let goTimer = 0;

  // 흔들 대상 (카드 #062, 칸 #403)
  let cardEl;
  let userBox;
  let pwBox;
  let dialogEl;

  // 애니메이션을 처음부터 다시 재생
  function shake(el) {
    if (!el) return;
    el.classList.remove('is-shake');
    void el.offsetWidth;
    el.classList.add('is-shake');
  }

  function setIdle() {
    btnGrow = true;
    btnState = 'idle';
    clearTimeout(growTimer);
    growTimer = setTimeout(() => (btnGrow = false), 700);
  }

  // 로그인 시도 함수
  async function handleLogin() {
    if (btnState !== 'idle') return;

    // 유효성 검사 초기화
    errorMessage = '';
    validationErrors = {};

    // 기본 유효성 검사
    if (!loginData.username) {
      validationErrors.username = '사용자명을 입력해주세요.';
    }
    if (!loginData.password) {
      validationErrors.password = '비밀번호를 입력해주세요.';
    }

    if (Object.keys(validationErrors).length > 0) {
      if (validationErrors.username) shake(userBox);
      if (validationErrors.password) shake(pwBox);
      return;
    }

    loading = true;
    btnGrow = false;
    btnState = 'busy';
    let ok = false;

    try {
      // 백엔드 로그인 API 호출
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: loginData.username,
          password: loginData.password
        })
      });

      const result = await response.json();

      if (result.success) {
        // JWT 토큰과 사용자 정보 저장
        localStorage.setItem('accessToken', result.accessToken);
        localStorage.setItem('user', JSON.stringify(result.user));

        if (loginData.rememberMe) {
          localStorage.setItem('rememberUser', loginData.username);
        } else {
          localStorage.removeItem('rememberUser');
        }

        // 체크를 잠깐 보여 준 뒤 대시보드로 이동
        ok = true;
        btnState = 'ok';
        goTimer = setTimeout(() => goto('/'), 500);
      } else {
        errorMessage = result.message || '로그인에 실패했습니다.';
      }

    } catch (error) {
      errorMessage = '로그인 처리 중 오류가 발생했습니다.';
      console.error('Login error:', error);
    } finally {
      loading = false;
      if (!ok) {
        setIdle();
        shake(cardEl);
      }
    }
  }

  // 비밀번호 표시/숨김 토글
  function togglePasswordVisibility() {
    showPassword = !showPassword;
  }

  // 회원가입 모달 열기
  function openSignupModal() {
    signupModal = true;
    signupErrorMessage = '';
    signupValidationErrors = {};
    signupData = {
      userId: '',
      username: '',
      email: '',
      password: '',
      passwordConfirm: ''
    };
  }

  // 회원가입 처리
  async function handleSignup() {
    signupErrorMessage = '';
    signupValidationErrors = {};

    // 유효성 검사
    if (!signupData.userId || signupData.userId.length < 4) {
      signupValidationErrors.userId = '아이디는 4자 이상이어야 합니다.';
    }
    if (!signupData.username || signupData.username.length < 2) {
      signupValidationErrors.username = '이름은 2자 이상이어야 합니다.';
    }
    if (!signupData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupData.email)) {
      signupValidationErrors.email = '유효한 이메일 주소를 입력해주세요.';
    }
    if (!signupData.password || signupData.password.length < 6) {
      signupValidationErrors.password = '비밀번호는 6자 이상이어야 합니다.';
    }
    if (signupData.password !== signupData.passwordConfirm) {
      signupValidationErrors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
    }

    if (Object.keys(signupValidationErrors).length > 0) {
      return;
    }

    signupLoading = true;

    try {
      // 백엔드 회원가입 API 호출
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: signupData.userId,
          name: signupData.username,
          email: signupData.email,
          password: signupData.password
        })
      });

      const result = await response.json();

      if (response.ok) {
        // 회원가입 성공 - 승인 대기 메시지 표시
        signupModal = false;
        errorMessage = '';
        alert(result.message || '회원가입이 완료되었습니다. 관리자 승인을 기다려주세요.');
      } else {
        signupErrorMessage = result.message || '회원가입에 실패했습니다.';
      }

    } catch (error) {
      signupErrorMessage = '회원가입 처리 중 오류가 발생했습니다.';
      console.error('Signup error:', error);
    } finally {
      signupLoading = false;
    }
  }

  // 회원가입 비밀번호 토글
  function toggleSignupPassword() {
    showSignupPassword = !showSignupPassword;
  }

  function toggleSignupPasswordConfirm() {
    showSignupPasswordConfirm = !showSignupPasswordConfirm;
  }

  // 네이티브 <dialog> 열고 닫기 (Esc 는 브라우저가 닫고 close 이벤트로 상태를 맞춤)
  $: if (dialogEl) {
    if (signupModal && !dialogEl.open) dialogEl.showModal();
    else if (!signupModal && dialogEl.open) dialogEl.close();
  }

  // 기억된 사용자명 로드
  onMount(() => {
    const rememberedUser = localStorage.getItem('rememberUser');
    if (rememberedUser) {
      loginData.username = rememberedUser;
      loginData.rememberMe = true;
    }
  });

  onDestroy(() => {
    clearTimeout(growTimer);
    clearTimeout(goTimer);
  });

</script>

<svelte:head>
  <title>로그인 - 재고관리시스템</title>
</svelte:head>

<div class="login-wrap">
  <!-- 왼쪽 3 : 오른쪽 2 — 좁은 화면은 로그인만 -->
  <div class="login-hero">
    <!-- 마스코트: 둥둥 떠 있고 그림자가 따라 줄었다 늘었다 -->
    <div class="mascot">
      <div class="flip">
        <img class="front" src="/images/boyack.png" alt="재고관리 마스코트" draggable="false" />
      </div>
      <span class="shadow" aria-hidden="true"></span>
    </div>
  </div>

  <div class="login-side">
    <div class="ux login-card" bind:this={cardEl} on:animationend={(e) => e.target === cardEl && cardEl.classList.remove('is-shake')}>
      <div class="brand">
        <Logo height={52} animate />
        <span>계정에 로그인하여 시스템을 이용하세요</span>
      </div>

      <form on:submit|preventDefault={handleLogin} novalidate>
        <div class="field">
          <label for="username">사용자명</label>
          <div class="box" class:is-err={validationErrors.username} bind:this={userBox} on:animationend={() => userBox.classList.remove('is-shake')}>
            <input
              id="username"
              type="text"
              class="input"
              bind:value={loginData.username}
              placeholder="사용자명을 입력하세요"
              autocomplete="username"
              disabled={loading}
              aria-invalid={validationErrors.username ? 'true' : undefined}
              on:input={() => validationErrors.username && (validationErrors.username = '')}
            />
          </div>
          {#if validationErrors.username}<p class="hint">{validationErrors.username}</p>{/if}
        </div>

        <div class="field">
          <label for="password">비밀번호</label>
          <div class="box" class:is-err={validationErrors.password} bind:this={pwBox} on:animationend={() => pwBox.classList.remove('is-shake')}>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              class="input pw"
              bind:value={loginData.password}
              placeholder="비밀번호를 입력하세요"
              autocomplete="current-password"
              disabled={loading}
              aria-invalid={validationErrors.password ? 'true' : undefined}
              on:input={() => validationErrors.password && (validationErrors.password = '')}
            />
            <button type="button" class="eye" aria-pressed={showPassword} aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'} on:click={togglePasswordVisibility} disabled={loading}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><g class="lid"><path d="M2 10s3-5.2 8-5.2S18 10 18 10s-3 5.2-8 5.2S2 10 2 10z"/><circle cx="10" cy="10" r="2.4"/></g><g class="lash"><path d="M3 10.4c2 2.4 4.4 3.4 7 3.4s5-1 7-3.4M6 13l-1 1.6M10 14v1.8M14 13l1 1.6"/></g></svg>
            </button>
          </div>
          {#if validationErrors.password}<p class="hint">{validationErrors.password}</p>{/if}
        </div>

        <label class="check">
          <input type="checkbox" bind:checked={loginData.rememberMe} disabled={loading} />
          사용자명 기억하기
        </label>

        <button
          type="submit"
          class="go"
          class:is-down={btnDown}
          class:is-grow={btnGrow}
          data-s={btnState}
          aria-busy={btnState === 'busy' ? 'true' : undefined}
          aria-disabled={btnState !== 'idle' ? 'true' : undefined}
          on:pointerdown={(e) => e.button === 0 && btnState === 'idle' && (btnDown = true)}
          on:pointerup={() => (btnDown = false)}
          on:pointerleave={() => (btnDown = false)}
          on:pointercancel={() => (btnDown = false)}
        >
          <span class="go-l">로그인</span>
          <i class="go-sp" aria-hidden="true"></i>
          <svg class="go-ck" viewBox="0 0 24 24" aria-hidden="true"><path d="m5.5 12.5 4.5 4.5 8.5-9.5"/></svg>
          <i class="go-ring" aria-hidden="true"></i>
        </button>
        <p class="sr" role="status">{btnState === 'busy' ? '로그인하는 중' : btnState === 'ok' ? '로그인했어요' : ''}</p>

        <div class="err" class:on={errorMessage}><span role="alert">{errorMessage}</span></div>
      </form>

      <p class="foot">
        계정이 없으신가요?
        <button type="button" class="link" on:click={openSignupModal}>회원가입</button>
      </p>
    </div>
    <p class="copy">© 2024 재고관리시스템. All rights reserved.</p>
  </div>
</div>

<!-- 회원가입 모달 -->
<dialog class="su card" bind:this={dialogEl} on:close={() => (signupModal = false)} aria-labelledby="su-title">
  <form on:submit|preventDefault={handleSignup} novalidate>
    <header>
      <h3 id="su-title">회원가입</h3>
      <button type="button" class="icon-btn" aria-label="닫기" on:click={() => (signupModal = false)}><X size={16} /></button>
    </header>

    {#if signupErrorMessage}
      <p class="su-alert" role="alert">{signupErrorMessage}</p>
    {/if}

    <div class="field">
      <label for="signup-userid">아이디</label>
      <input id="signup-userid" type="text" class="input" class:bad={signupValidationErrors.userId} bind:value={signupData.userId} placeholder="아이디 (4자 이상)" autocomplete="username" disabled={signupLoading} />
      {#if signupValidationErrors.userId}<p class="hint">{signupValidationErrors.userId}</p>{/if}
    </div>

    <div class="field">
      <label for="signup-username">이름</label>
      <input id="signup-username" type="text" class="input" class:bad={signupValidationErrors.username} bind:value={signupData.username} placeholder="이름 (2자 이상)" autocomplete="name" disabled={signupLoading} />
      {#if signupValidationErrors.username}<p class="hint">{signupValidationErrors.username}</p>{/if}
    </div>

    <div class="field">
      <label for="signup-email">이메일</label>
      <input id="signup-email" type="email" class="input" class:bad={signupValidationErrors.email} bind:value={signupData.email} placeholder="example@email.com" autocomplete="email" disabled={signupLoading} />
      {#if signupValidationErrors.email}<p class="hint">{signupValidationErrors.email}</p>{/if}
    </div>

    <div class="field">
      <label for="signup-password">비밀번호</label>
      <div class="box">
        <input id="signup-password" type={showSignupPassword ? 'text' : 'password'} class="input pw" class:bad={signupValidationErrors.password} bind:value={signupData.password} placeholder="비밀번호 (6자 이상)" autocomplete="new-password" disabled={signupLoading} />
        <button type="button" class="eye" aria-pressed={showSignupPassword} aria-label={showSignupPassword ? '비밀번호 숨기기' : '비밀번호 보기'} on:click={toggleSignupPassword} disabled={signupLoading}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><g class="lid"><path d="M2 10s3-5.2 8-5.2S18 10 18 10s-3 5.2-8 5.2S2 10 2 10z"/><circle cx="10" cy="10" r="2.4"/></g><g class="lash"><path d="M3 10.4c2 2.4 4.4 3.4 7 3.4s5-1 7-3.4M6 13l-1 1.6M10 14v1.8M14 13l1 1.6"/></g></svg>
        </button>
      </div>
      {#if signupValidationErrors.password}<p class="hint">{signupValidationErrors.password}</p>{/if}
    </div>

    <div class="field">
      <label for="signup-password-confirm">비밀번호 확인</label>
      <div class="box">
        <input id="signup-password-confirm" type={showSignupPasswordConfirm ? 'text' : 'password'} class="input pw" class:bad={signupValidationErrors.passwordConfirm} bind:value={signupData.passwordConfirm} placeholder="비밀번호 확인" autocomplete="new-password" disabled={signupLoading} />
        <button type="button" class="eye" aria-pressed={showSignupPasswordConfirm} aria-label={showSignupPasswordConfirm ? '비밀번호 숨기기' : '비밀번호 보기'} on:click={toggleSignupPasswordConfirm} disabled={signupLoading}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><g class="lid"><path d="M2 10s3-5.2 8-5.2S18 10 18 10s-3 5.2-8 5.2S2 10 2 10z"/><circle cx="10" cy="10" r="2.4"/></g><g class="lash"><path d="M3 10.4c2 2.4 4.4 3.4 7 3.4s5-1 7-3.4M6 13l-1 1.6M10 14v1.8M14 13l1 1.6"/></g></svg>
        </button>
      </div>
      {#if signupValidationErrors.passwordConfirm}<p class="hint">{signupValidationErrors.passwordConfirm}</p>{/if}
    </div>

    <footer>
      <button type="button" class="btn btn-outline" on:click={() => (signupModal = false)} disabled={signupLoading}>취소</button>
      <button type="submit" class="btn btn-dark" disabled={signupLoading}>
        {#if signupLoading}<i class="mini-sp" aria-hidden="true"></i>가입 중...{:else}회원가입{/if}
      </button>
    </footer>
  </form>
</dialog>

<style>
  /* body 가 overflow:hidden 이라 자체 스크롤 */
  .login-wrap { height: 100vh; overflow: auto; display: grid; grid-template-columns: 3fr 2fr; background: var(--bg); }
  .login-hero { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; background: #f6efea; }
  /* 마스코트 */
  .mascot { position: relative; width: min(380px, 55%); }
  .flip img { animation: bob 3.2s ease-in-out infinite; }
  .flip img { display: block; width: 100%; height: auto; user-select: none; }
  @keyframes bob { 50% { translate: 0 -8px; } }
  .shadow { display: block; width: 46%; height: 14px; margin: -10px auto 0; border-radius: 50%; background: rgba(107,91,83,.16); filter: blur(4px); animation: shade 3.2s ease-in-out infinite; }
  @keyframes shade { 50% { transform: scaleX(.86); opacity: .7; } }
  @media (prefers-reduced-motion: reduce) { .flip img, .shadow { animation: none; } }
  .login-side { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 24px; padding: 24px; }
  .login-card { width: 100%; max-width: 340px; }
  @media (max-width: 768px) { .login-wrap { grid-template-columns: 1fr; } .login-hero { display: none; } }

  /* 브랜드 마크 — logo-drop */
  .brand { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-bottom: 28px; text-align: center; }
  .brand :global(.logo) { margin-bottom: 10px; }
  .brand span { font-size: 13px; color: var(--text-3); }

  form { display: flex; flex-direction: column; gap: 14px; }
  .login-card .field > label, .check { font-size: 14px; }
  .login-card .field > label { font-weight: 600; color: var(--text); }
  .login-card .input { height: 40px; font-size: 14px; }
  .hint { margin: 2px 0 0; font-size: 12px; color: var(--red); }
  .check { display: inline-flex; align-items: center; gap: 8px; color: var(--text-2); cursor: pointer; align-self: flex-start; }
  .check input { width: 15px; height: 15px; margin: 0; accent-color: var(--text); }

  /* #403 : 칸 흔들림 + 빨간 밑줄 */
  .box { position: relative; }
  .box::after { content: ""; position: absolute; left: 8px; right: 8px; bottom: -1px; height: 2px; border-radius: 2px; background: var(--red); transform: scaleX(0); transform-origin: left; transition: transform .5s var(--ux-ease); pointer-events: none; }
  .box.is-err::after { transform: scaleX(1); }
  .box.is-err .input { border-color: color-mix(in srgb, var(--red) 55%, transparent); }
  .box:global(.is-shake) { animation: u403-shake .45s cubic-bezier(.36, .07, .19, .97); }
  @keyframes u403-shake { 15% { transform: translateX(-7px); } 35% { transform: translateX(6px); } 55% { transform: translateX(-4px); } 75% { transform: translateX(2px); } }

  /* #403 : 눈 아이콘 — 감은 눈(속눈썹) ↔ 뜬 눈 */
  .input.pw { padding-right: 44px; }
  .eye { position: absolute; right: 4px; top: 50%; translate: 0 -50%; width: 32px; height: 32px; display: grid; place-items: center; border: 0; padding: 0; border-radius: var(--radius); background: none; color: var(--text-3); cursor: pointer; transition: color .2s, background .2s; }
  .eye:hover { color: var(--text); background: var(--bg-hover); }
  .eye svg { width: 20px; height: 20px; overflow: visible; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
  .eye .lid { transform-origin: 10px 10px; transform: scaleY(.1); transition: transform .45s var(--ux-spring); }
  .eye .lash { opacity: 1; transform-origin: 10px 10px; transition: opacity .2s, transform .4s var(--ux-spring); }
  .eye[aria-pressed="true"] .lid { transform: none; }
  .eye[aria-pressed="true"] .lash { opacity: 0; transform: translateY(-3px); }

  /* #438 : 로딩 → 완료 버튼 (색은 어두운 버튼, 반경은 CHAE-KEY 로) */
  .go { --w: 100%; position: relative; align-self: center; width: var(--w); height: 42px; margin-top: 4px; padding: 0; border: 0; border-radius: var(--radius); background: var(--text); color: #fff; font-size: 15px; font-weight: 600; cursor: pointer; transform: scale(var(--k, 1)); transition: width .46s cubic-bezier(.65, 0, .35, 1), border-radius .46s cubic-bezier(.65, 0, .35, 1), background-color .35s var(--ux-ease), transform .5s cubic-bezier(.34, 1.7, .5, 1); }
  .go:hover { --k: 1.02; background-color: #3f3f46; }
  .go.is-down { --k: .93; transition: width .46s cubic-bezier(.65, 0, .35, 1), border-radius .46s cubic-bezier(.65, 0, .35, 1), background-color .35s var(--ux-ease), transform .12s var(--ux-ease); }
  .go.is-grow { transition: width .62s cubic-bezier(.34, 1.32, .5, 1), border-radius .62s cubic-bezier(.34, 1.32, .5, 1), background-color .35s var(--ux-ease), transform .5s cubic-bezier(.34, 1.7, .5, 1); }
  .go[data-s="busy"], .go[data-s="ok"] { --w: 42px; border-radius: 21px; cursor: default; }
  .go[data-s="busy"]:hover { background-color: var(--text); --k: 1; }
  .go-l { display: block; white-space: nowrap; transition: opacity .22s var(--ux-ease), filter .22s var(--ux-ease), transform .3s var(--ux-ease); }
  .go[data-s="busy"] .go-l, .go[data-s="ok"] .go-l { opacity: 0; filter: blur(4px); transform: scale(.9); }
  .go[data-s="idle"].is-grow .go-l { transition-delay: .16s; }
  .go-sp, .go-ck { position: absolute; left: 50%; top: 50%; width: 22px; height: 22px; margin: -11px 0 0 -11px; opacity: 0; transform: scale(.4); transition: opacity .2s var(--ux-ease), transform .4s cubic-bezier(.34, 1.6, .5, 1); pointer-events: none; }
  .go-sp { border-radius: 50%; border: 2.5px solid color-mix(in srgb, currentColor 28%, transparent); border-top-color: currentColor; animation: u438-spin .75s linear infinite; }
  @keyframes u438-spin { to { rotate: 360deg; } }
  .go[data-s="busy"] .go-sp { opacity: 1; transform: none; transition-delay: .22s; }
  .go-ck { fill: none; stroke: currentColor; stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; }
  .go-ck path { stroke-dasharray: 20; stroke-dashoffset: 20; transition: stroke-dashoffset .38s var(--ux-ease) .12s; }
  .go[data-s="ok"], .go[data-s="ok"]:hover { background: var(--green); animation: u438-pop .5s cubic-bezier(.34, 1.7, .5, 1); }
  @keyframes u438-pop { 40% { transform: scale(1.12); } }
  .go[data-s="ok"] .go-ck { opacity: 1; transform: none; }
  .go[data-s="ok"] .go-ck path { stroke-dashoffset: 0; }
  .go-ring { position: absolute; inset: 0; border-radius: inherit; box-shadow: 0 0 0 2px var(--green); opacity: 0; pointer-events: none; }
  .go[data-s="ok"] .go-ring { animation: u438-ring .7s var(--ux-ease) .1s; }
  @keyframes u438-ring { 0% { opacity: .7; transform: scale(1); } 100% { opacity: 0; transform: scale(1.7); } }
  .sr { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  /* #062 : 카드가 고개를 젓듯 흔들림 + 문구가 펼쳐짐 */
  .login-card:global(.is-shake) { animation: u062-no .5s cubic-bezier(.36, .07, .19, .97); }
  @keyframes u062-no { 15% { transform: translateX(-9px) rotate(-.6deg); } 30% { transform: translateX(8px) rotate(.5deg); } 45% { transform: translateX(-6px); } 60% { transform: translateX(4px); } 75% { transform: translateX(-2px); } }
  .err { display: grid; grid-template-rows: 0fr; margin-top: -14px; transition: grid-template-rows .35s var(--ux-ease); }
  .err > span { overflow: hidden; min-height: 0; font-size: 13px; font-weight: 500; color: var(--red); text-align: center; }
  .err > span::before { content: ""; display: block; height: 10px; }
  .err.on { grid-template-rows: 1fr; }

  .foot { margin: 24px 0 0; text-align: center; font-size: 13px; color: var(--text-3); }
  .link { margin-left: 4px; padding: 0; border: 0; background: none; font: inherit; font-weight: 600; color: var(--text); cursor: pointer; text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--border-strong); }
  .link:hover { text-decoration-color: currentColor; }
  .copy { margin: 0; font-size: 12px; color: var(--text-3); }

  /* 회원가입 모달 — 네이티브 dialog */
  .su { width: min(420px, calc(100vw - 32px)); max-height: calc(100vh - 32px); padding: 0; color: var(--text); box-shadow: var(--shadow-pop); overflow: auto; }
  .su[open] { animation: su-in .2s var(--ux-ease); }
  .su::backdrop { background: rgba(24, 24, 27, .4); }
  .su[open]::backdrop { animation: su-fade .2s var(--ux-ease); }
  @keyframes su-in { from { opacity: 0; transform: scale(.96); } }
  @keyframes su-fade { from { opacity: 0; } }
  .su form { gap: 12px; padding: 20px; }
  .su header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
  .su h3 { margin: 0; font-size: 16px; font-weight: 600; }
  .su-alert { margin: 0; padding: 8px 10px; border-radius: var(--radius); background: var(--red-soft); color: var(--red); font-size: 13px; }
  .su .input.bad { border-color: var(--red); }
  .su footer { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
  .mini-sp { width: 12px; height: 12px; border-radius: 50%; border: 2px solid color-mix(in srgb, currentColor 30%, transparent); border-top-color: currentColor; animation: u438-spin .75s linear infinite; }

  @media (prefers-reduced-motion: reduce) {
    .login-card:global(.is-shake), .box:global(.is-shake) { animation: none; }
  }
</style>
