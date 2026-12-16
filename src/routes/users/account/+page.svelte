<!-- Lucian UX/UI Prompt #036 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#036 -->
<script>
  import { UserRound, Lock, Save, Camera, Check } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import PageHeader from '$lib/ui/PageHeader.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import PasswordMeter from '$lib/ui/PasswordMeter.svelte';
  import { toast } from '$lib/ui/toast.js';

  // 현재 사용자 정보
  let userInfo = {
    name: "",
    email: "",
    // birthDate: "1989-03-15",
    avatar: ""
  };

  // 비밀번호 변경용 데이터
  let passwordData = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  };

  let showPasswordModal = false;
  let showAvatarModal = false;
  let selectedFile = null;
  let previewUrl = null;

  $: initial = (userInfo.name || '?').trim().charAt(0);

  // localStorage에서 사용자 정보 불러오기
  onMount(() => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        userInfo.name = user.name || "김관리자";
        userInfo.email = user.email || "admin@stockmanage.com";
        // userInfo.birthDate = user.birthDate || "1989-03-15";
        // 저장된 아바타가 있으면 불러오기
        const savedAvatar = localStorage.getItem('userAvatar');
        if (savedAvatar) {
          userInfo.avatar = savedAvatar;
        }
      }
    }
  });

  function updateProfile() {
    // localStorage에 사용자 정보 업데이트
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        user.name = userInfo.name;
        localStorage.setItem('user', JSON.stringify(user));
      }
    }
    toast('계정 정보를 저장했어요', 'ok');
  }

  function openPasswordModal() {
    showPasswordModal = true;
  }

  function closePasswordModal() {
    showPasswordModal = false;
    // 비밀번호 필드 초기화
    passwordData.currentPassword = "";
    passwordData.newPassword = "";
    passwordData.confirmPassword = "";
  }

  async function updatePassword() {
    // 비밀번호 확인
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast("새 비밀번호가 일치하지 않습니다.", 'error');
      return;
    }

    if (!passwordData.currentPassword || !passwordData.newPassword) {
      toast("모든 필드를 입력해주세요.", 'error');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast("새 비밀번호는 6자 이상이어야 합니다.", 'error');
      return;
    }

    try {
      // 현재 로그인한 사용자 정보 가져오기
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        toast("로그인 정보가 없습니다. 다시 로그인해주세요.", 'error');
        return;
      }
      const user = JSON.parse(userStr);

      // 백엔드 API 호출
      const response = await fetch('/api/users/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({
          userId: user.id || user.username,
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });

      const result = await response.json();

      if (response.ok) {
        toast("비밀번호를 변경했어요", 'ok');
        closePasswordModal();
      } else {
        toast(result.message || "비밀번호 변경에 실패했습니다.", 'error');
      }
    } catch (error) {
      console.error('Password change error:', error);
      toast("비밀번호 변경 중 오류가 발생했습니다.", 'error');
    }
  }

  function openAvatarModal() {
    showAvatarModal = true;
    selectedFile = null;
    previewUrl = null;
  }

  function closeAvatarModal() {
    showAvatarModal = false;
    selectedFile = null;
    previewUrl = null;
  }

  function handleFileChange(event) {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast('이미지 파일만 업로드 가능합니다.', 'error');
        return;
      }

      if (file.size > 5 * 1024 * 1024) { // 5MB 제한
        toast('파일 크기는 5MB를 초과할 수 없습니다.', 'error');
        return;
      }

      selectedFile = file;

      // 미리보기 생성
      const reader = new FileReader();
      reader.onload = (e) => {
        previewUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  function uploadAvatar() {
    if (!previewUrl) {
      toast('이미지를 선택해주세요.', 'error');
      return;
    }

    // localStorage에 아바타 저장
    if (typeof window !== 'undefined') {
      localStorage.setItem('userAvatar', previewUrl);
      userInfo.avatar = previewUrl;

      // 커스텀 이벤트 발생시켜 Sidebar 업데이트
      window.dispatchEvent(new Event('avatarUpdated'));
    }

    toast('프로필 사진을 변경했어요', 'ok');
    closeAvatarModal();
  }
</script>

<svelte:head>
  <title>계정관리 - 재고관리시스템</title>
</svelte:head>

<div class="page">
  <PageHeader icon={UserRound} title="계정관리" crumbs={['사용자관리']} desc="내 프로필과 비밀번호를 관리합니다">
    <button class="btn btn-outline" on:click={openPasswordModal}><Lock size={14} />비밀번호 변경</button>
    <button class="btn btn-dark" on:click={updateProfile}><Save size={14} />정보 저장</button>
  </PageHeader>

  <div class="page-scroll">
    <div class="card card-pad wrap">
      <div class="card-head"><strong>계정 정보</strong></div>

      <div class="form-row">
        <span class="lab">프로필 사진</span>
        <div class="av-line">
          <div class="av">
            {#if userInfo.avatar}<img src={userInfo.avatar} alt="프로필" />{:else}{initial}{/if}
          </div>
          <button class="btn btn-outline btn-sm" on:click={openAvatarModal}><Camera size={13} />사진 변경</button>
        </div>
      </div>

      <div class="form-row">
        <label for="name">이름</label>
        <input id="name" class="input" bind:value={userInfo.name} placeholder="이름을 입력하세요" />
      </div>

      <div class="form-row last">
        <label for="email">이메일</label>
        <input id="email" class="input" type="email" bind:value={userInfo.email} placeholder="이메일을 입력하세요" />
      </div>
    </div>
  </div>
</div>

<!-- 비밀번호 변경 모달 -->
<Dialog title="비밀번호 변경" open={showPasswordModal} width="420px" on:close={closePasswordModal}>
  <div class="stack">
    <div class="field">
      <label for="modalCurrentPassword">현재 비밀번호</label>
      <input id="modalCurrentPassword" class="input" type="password" autocomplete="current-password"
        bind:value={passwordData.currentPassword} placeholder="현재 비밀번호를 입력하세요" />
    </div>
    <PasswordMeter id="modalNewPassword" label="새 비밀번호" bind:value={passwordData.newPassword} placeholder="새 비밀번호를 입력하세요" />
    <div class="field">
      <label for="modalConfirmPassword">새 비밀번호 확인</label>
      <input id="modalConfirmPassword" class="input" type="password" autocomplete="new-password"
        class:bad={passwordData.confirmPassword && passwordData.confirmPassword !== passwordData.newPassword}
        bind:value={passwordData.confirmPassword} placeholder="새 비밀번호를 다시 입력하세요" />
    </div>
  </div>
  <svelte:fragment slot="footer">
    <button class="btn btn-outline" on:click={closePasswordModal}>취소</button>
    <button class="btn btn-dark" on:click={updatePassword}>비밀번호 변경</button>
  </svelte:fragment>
</Dialog>

<!-- 프로필 사진 변경 모달 -->
<Dialog title="프로필 사진 변경" open={showAvatarModal} width="400px" on:close={closeAvatarModal}>
  <div class="stack">
    <div class="av av-lg">
      {#if previewUrl || userInfo.avatar}<img src={previewUrl || userInfo.avatar} alt="미리보기" />{:else}{initial}{/if}
    </div>
    <div class="field">
      <label for="avatar-upload">이미지 파일 선택</label>
      <input id="avatar-upload" class="file" type="file" accept="image/*" on:change={handleFileChange} />
      <span class="hint">PNG, JPG, GIF (최대 5MB)</span>
    </div>
    {#if previewUrl}
      <p class="picked"><Check size={14} />이미지를 선택했어요. 저장을 눌러 변경을 완료하세요.</p>
    {/if}
  </div>
  <svelte:fragment slot="footer">
    <button class="btn btn-outline" on:click={closeAvatarModal}>취소</button>
    <button class="btn btn-dark" on:click={uploadAvatar} disabled={!previewUrl}>저장</button>
  </svelte:fragment>
</Dialog>

<style>
  .page { display: flex; flex-direction: column; height: 100%; min-height: 0; }
  .wrap { max-width: 760px; }
  .form-row { display: grid; grid-template-columns: 160px minmax(0, 400px); gap: 16px; align-items: center; padding: 14px 0; border-top: 1px solid var(--border); }
  .form-row > label, .form-row > .lab { font-size: 13px; font-weight: 600; }
  .av-line { display: flex; align-items: center; gap: 12px; }
  .av { display: grid; place-items: center; width: 48px; height: 48px; flex-shrink: 0; border-radius: 6px; overflow: hidden; background: var(--bg-muted); box-shadow: inset 0 0 0 1px var(--border); font-size: 18px; font-weight: 600; color: var(--text-2); }
  .av img { width: 100%; height: 100%; object-fit: cover; }
  .av-lg { width: 88px; height: 88px; font-size: 32px; margin: 0 auto; }
  .stack { display: flex; flex-direction: column; gap: 14px; }
  .hint { font-size: 12px; color: var(--text-3); }
  .file { font-size: 13px; color: var(--text-2); }
  .file::file-selector-button { height: 28px; margin-right: 10px; padding: 0 10px; border: 0; border-radius: var(--radius); background: var(--bg-muted); box-shadow: inset 0 0 0 1px var(--border-strong); font: inherit; font-size: 12px; color: var(--text); cursor: pointer; }
  .picked { display: flex; align-items: center; gap: 6px; margin: 0; padding: 8px 10px; border-radius: var(--radius); background: var(--green-soft); font-size: 12px; color: var(--green); }
  .input.bad { border-color: var(--red); }
  @media (max-width: 640px) { .form-row { grid-template-columns: 1fr; gap: 6px; } }
</style>
