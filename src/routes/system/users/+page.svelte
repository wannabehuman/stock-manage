<!-- Lucian UX/UI Prompt #436 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#436 -->
<!-- Lucian UX/UI Prompt #036 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#036 -->
<script>
  import { Users, UserPlus, Pencil, KeyRound, Trash, Search, Inbox } from '@lucide/svelte';
  import PageHeader from '$lib/ui/PageHeader.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Select from '$lib/ui/Select.svelte';
  import DeleteConfirm from '$lib/ui/DeleteConfirm.svelte';
  import PasswordMeter from '$lib/ui/PasswordMeter.svelte';
  import { toast } from '$lib/ui/toast.js';
  import { onMount } from 'svelte';

  let users = [];
  let filteredUsers = [];
  let showModal = false;
  let showResetPasswordModal = false;
  let isEditMode = false;

  // 검색 필터
  let searchUsername = '';
  let searchName = '';
  let searchStatus = '';

  // 모달 폼 데이터
  let formData = {
    id: '',
    username: '',
    password: '',
    name: '',
    email: '',
    phone: '',
    role: 'user',
    status: 'active'
  };

  // 비밀번호 초기화
  let resetPasswordUserId = '';
  let resetPasswordUsername = '';
  let newPassword = '';

  onMount(() => {
    loadUsers();
  });

  async function loadUsers() {
    try {
      const token = localStorage.getItem('accessToken');
      const userStr = localStorage.getItem('user');

      console.log('Access Token:', token ? 'exists' : 'missing');

      if (userStr) {
        const user = JSON.parse(userStr);
        console.log('Current user:', user);
        console.log('User role:', user.role);
        console.log('User status:', user.status);
      }

      if (!token) {
        alert('로그인이 필요합니다. 다시 로그인해주세요.');
        window.location.href = '/login';
        return;
      }

      const response = await fetch('/api/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        if (response.status === 401) {
          alert('인증이 만료되었습니다. 다시 로그인해주세요.');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
          return;
        }

        if (response.status === 403) {
          const userStr = localStorage.getItem('user');
          if (userStr) {
            const user = JSON.parse(userStr);
            toast(`관리자 권한이 필요합니다. (현재 사용자: ${user.username} · 권한: ${user.role} · 상태: ${user.status})`, 'error');
          } else {
            toast('관리자 권한이 필요합니다.', 'error');
          }
          return;
        }

        let errorMessage = '사용자 목록 조회 실패';
        try {
          const error = await response.json();
          errorMessage = error.message || errorMessage;
        } catch (e) {
          console.error('Error parsing response:', e);
        }
        throw new Error(errorMessage);
      }

      users = await response.json();
      console.log('Users loaded:', users.length);
      applyFilters();
    } catch (error) {
      console.error('사용자 목록 조회 실패:', error);
      toast(error.message || '사용자 목록을 불러오는데 실패했습니다.', 'error');
    }
  }

  function applyFilters() {
    filteredUsers = users.filter(user => {
      const matchUsername = !searchUsername || user.username.toLowerCase().includes(searchUsername.toLowerCase());
      const matchName = !searchName || user.name.toLowerCase().includes(searchName.toLowerCase());
      const matchStatus = !searchStatus || user.status === searchStatus;

      return matchUsername && matchName && matchStatus;
    });
  }

  function openAddModal() {
    isEditMode = false;
    formData = {
      id: '',
      username: '',
      password: '',
      name: '',
      email: '',
      phone: '',
      role: 'user',
      status: 'active'
    };
    showModal = true;
  }

  function openEditModal(user) {
    isEditMode = true;
    formData = {
      id: user.id,
      username: user.username,
      password: '',
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status
    };
    showModal = true;
  }

  async function saveUser() {
    try {
      if (isEditMode) {
        // 수정
        const response = await fetch(`/api/users/${formData.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            role: formData.role,
            status: formData.status
          })
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || '사용자 수정 실패');
        }

        toast('사용자 정보를 수정했어요', 'ok');
      } else {
        // 추가 - 유효성 검사
        if (!formData.username || formData.username.length < 4) {
          toast('아이디는 4자 이상이어야 합니다.', 'error');
          return;
        }
        if (!formData.password || formData.password.length < 6) {
          toast('비밀번호는 6자 이상이어야 합니다.', 'error');
          return;
        }
        if (!formData.name || formData.name.length < 2) {
          toast('이름은 2자 이상이어야 합니다.', 'error');
          return;
        }

        // 회원가입 API 사용
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: formData.username,
            password: formData.password,
            name: formData.name,
            email: formData.email
          })
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || '사용자 추가 실패');
        }

        // 회원가입 후 상태/권한 업데이트가 필요한 경우 (관리자가 직접 추가하는 경우)
        toast('사용자를 추가했어요. 필요하면 승인 상태를 변경해주세요.', 'ok');
      }

      showModal = false;
      loadUsers();
    } catch (error) {
      console.error('저장 실패:', error);
      toast(error.message || '저장에 실패했습니다.', 'error');
    }
  }

  async function deleteUser(userId, username) {
    // 확인은 DeleteConfirm(#436) 모달에서 받는다
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '사용자 삭제 실패');
      }

      toast('사용자를 삭제했어요', 'ok');
      loadUsers();
    } catch (error) {
      console.error('삭제 실패:', error);
      toast(error.message || '삭제에 실패했습니다.', 'error');
    }
  }

  function openResetPasswordModal(userId, username) {
    resetPasswordUserId = userId;
    resetPasswordUsername = username;
    newPassword = '';
    showResetPasswordModal = true;
  }

  async function resetPassword() {
    if (!newPassword || newPassword.length < 6) {
      toast('비밀번호는 최소 6자 이상이어야 합니다.', 'error');
      return;
    }

    try {
      const response = await fetch(`/api/users/${resetPasswordUserId}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({ newPassword })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '비밀번호 초기화 실패');
      }

      const result = await response.json();
      toast(result.message || '비밀번호를 초기화했어요', 'ok');
      showResetPasswordModal = false;
    } catch (error) {
      console.error('비밀번호 초기화 실패:', error);
      toast(error.message || '비밀번호 초기화에 실패했습니다.', 'error');
    }
  }

  function getStatusBadge(status) {
    const statusMap = {
      'pending': { color: 'accent', text: '승인대기' },
      'active': { color: 'green', text: '활성' },
      'rejected': { color: 'red', text: '승인거부' }
    };
    return statusMap[status] || { color: 'gray', text: status };
  }

  function getRoleBadge(role) {
    const roleMap = {
      'admin': { color: 'accent', text: '관리자' },
      'user': { color: 'gray', text: '일반사용자' }
    };
    return roleMap[role] || { color: 'gray', text: role };
  }

  // 삭제 확인 모달 대상
  let deleteTarget = null;
  let showDeleteConfirm = false;
  function askDelete(user) {
    deleteTarget = user;
    showDeleteConfirm = true;
  }

</script>

<svelte:head>
  <title>회원관리 - 재고관리시스템</title>
</svelte:head>

<div class="page">
  <PageHeader icon={Users} title="회원관리" crumbs={['시스템관리']} desc="계정·권한·승인 상태를 관리합니다">
    <button class="btn btn-accent" on:click={openAddModal}><UserPlus size={14} />회원 추가</button>
  </PageHeader>

  <div class="page-body">
    <!-- 검색 필터 -->
    <div class="filters">
      <div class="field">
        <label for="search-username">사용자ID</label>
        <input id="search-username" class="input" type="text" placeholder="사용자ID 입력" bind:value={searchUsername} on:input={applyFilters} />
      </div>
      <div class="field">
        <label for="search-name">이름</label>
        <input id="search-name" class="input" type="text" placeholder="이름 입력" bind:value={searchName} on:input={applyFilters} />
      </div>
      <div class="field">
        <label for="search-status">상태</label>
        <Select id="search-status" bind:value={searchStatus} on:change={applyFilters} options={[
          { value: '', label: '전체' }, { value: 'pending', label: '승인대기' }, { value: 'active', label: '활성' }, { value: 'rejected', label: '승인거부' }
        ]} />
      </div>
      <button class="btn btn-dark" on:click={applyFilters}><Search size={14} />검색</button>
    </div>

    <!-- 회원 목록 -->
    <section class="card list">
      <div class="sec-head">
        <strong>회원 목록</strong>
        <span class="badge badge-gray num">{filteredUsers.length}명</span>
      </div>
      <div class="tbl-wrap">
        <table class="tbl">
          <thead>
            <tr><th>사용자ID</th><th>이름</th><th>이메일</th><th>전화번호</th><th>권한</th><th>상태</th><th>가입일</th><th class="r">관리</th></tr>
          </thead>
          <tbody>
            {#each filteredUsers as user}
              <tr>
                <td class="mono">{user.username}</td>
                <td>{user.name}</td>
                <td class="t2">{user.email || '-'}</td>
                <td class="num t2">{user.phone || '-'}</td>
                <td><span class="badge badge-{getRoleBadge(user.role).color}">{getRoleBadge(user.role).text}</span></td>
                <td><span class="status status-{getStatusBadge(user.status).color}">{getStatusBadge(user.status).text}</span></td>
                <td class="num t2">{new Date(user.createdAt).toLocaleDateString('ko-KR')}</td>
                <td class="r">
                  <div class="acts">
                    <button class="icon-btn" title="수정" aria-label="수정" on:click={() => openEditModal(user)}><Pencil size={14} /></button>
                    <button class="icon-btn" title="비밀번호 초기화" aria-label="비밀번호 초기화" on:click={() => openResetPasswordModal(user.id, user.username)}><KeyRound size={14} /></button>
                    <button class="icon-btn del" title="삭제" aria-label="삭제" on:click={() => askDelete(user)}><Trash size={14} /></button>
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
        {#if !filteredUsers.length}
          <div class="nodata empty"><span class="empty-ic"><Inbox size={18} /></span>조건에 맞는 회원이 없습니다.</div>
        {/if}
      </div>
    </section>
  </div>
</div>

<!-- 회원 추가/수정 모달 -->
<Dialog title={isEditMode ? '회원 정보 수정' : '회원 추가'} open={showModal} width="520px" on:close={() => (showModal = false)}>
  <div class="grid2">
    {#if !isEditMode}
      <div class="field">
        <label for="username">사용자ID <em>*</em></label>
        <input id="username" class="input" type="text" bind:value={formData.username} required />
      </div>
      <div class="field">
        <label for="name">이름 <em>*</em></label>
        <input id="name" class="input" type="text" bind:value={formData.name} required />
      </div>
      <div class="span2">
        <PasswordMeter id="password" label="비밀번호 *" bind:value={formData.password} />
      </div>
    {:else}
      <div class="field">
        <label for="username-ro">사용자ID</label>
        <input id="username-ro" class="input" type="text" value={formData.username} disabled />
      </div>
      <div class="field">
        <label for="name">이름 <em>*</em></label>
        <input id="name" class="input" type="text" bind:value={formData.name} required />
      </div>
    {/if}

    <div class="field">
      <label for="email">이메일</label>
      <input id="email" class="input" type="email" bind:value={formData.email} />
    </div>
    <div class="field">
      <label for="phone">전화번호</label>
      <input id="phone" class="input" type="tel" bind:value={formData.phone} />
    </div>
    <div class="field">
      <label for="role">권한 <em>*</em></label>
      <Select id="role" bind:value={formData.role} required options={[{ value: 'user', label: '일반사용자' }, { value: 'admin', label: '관리자' }]} />
    </div>
    <div class="field">
      <label for="status">상태 <em>*</em></label>
      <Select id="status" bind:value={formData.status} required options={[
        { value: 'pending', label: '승인대기' }, { value: 'active', label: '활성' }, { value: 'rejected', label: '승인거부' }
      ]} />
    </div>
  </div>
  <svelte:fragment slot="footer">
    <button class="btn btn-outline" on:click={() => (showModal = false)}>취소</button>
    <button class="btn btn-dark" on:click={saveUser}>저장</button>
  </svelte:fragment>
</Dialog>

<!-- 비밀번호 초기화 모달 -->
<Dialog title="비밀번호 초기화" open={showResetPasswordModal} width="420px" on:close={() => (showResetPasswordModal = false)}>
  <p class="lead"><strong>{resetPasswordUsername}</strong> 사용자의 비밀번호를 초기화합니다.</p>
  <PasswordMeter id="new-password" label="새 비밀번호 (최소 6자)" bind:value={newPassword} placeholder="새 비밀번호 입력" />
  <svelte:fragment slot="footer">
    <button class="btn btn-outline" on:click={() => (showResetPasswordModal = false)}>취소</button>
    <button class="btn btn-dark" on:click={resetPassword}>초기화</button>
  </svelte:fragment>
</Dialog>

<!-- 삭제 확인 (#436) -->
<DeleteConfirm
  bind:open={showDeleteConfirm}
  title="회원을 삭제할까요?"
  desc={deleteTarget ? `‘${deleteTarget.username}’ 계정이 지워지고, 되돌릴 수 없어요.` : ''}
  onConfirm={() => deleteUser(deleteTarget.id, deleteTarget.username)}
/>

<style>
  .page { display: flex; flex-direction: column; height: 100%; min-height: 0; }
  .filters { display: flex; align-items: flex-end; gap: 8px; flex-wrap: wrap; flex-shrink: 0; }
  .filters .field { width: 180px; }
  .list { flex: 1; display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
  .sec-head { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
  .sec-head strong { font-size: 13px; font-weight: 600; }
  .tbl-wrap { flex: 1; min-height: 0; overflow: auto; }
  .tbl { width: 100%; border-collapse: collapse; font-size: 13px; }
  .tbl th { position: sticky; top: 0; z-index: 1; height: 32px; padding: 0 12px; text-align: left; font-size: 12px; font-weight: 500; color: var(--text-3); background: var(--bg-sub); border-bottom: 1px solid var(--border); white-space: nowrap; }
  .tbl td { height: 40px; padding: 0 12px; border-bottom: 1px solid var(--border); white-space: nowrap; }
  .tbl tbody tr { transition: background .12s; }
  .tbl tbody tr:hover { background: var(--bg-sub); }
  .r { text-align: right !important; }
  .t2 { color: var(--text-2); }
  .acts { display: inline-flex; gap: 2px; }
  .icon-btn.del:hover { background: var(--red-soft); color: var(--red); }
  .empty { flex-direction: column; gap: 10px; padding: 48px 24px; }
  .empty .empty-ic { width: 40px; height: 40px; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 12px; }
  .span2 { grid-column: 1 / -1; }
  em { font-style: normal; color: var(--red); }
  .lead { margin: 0 0 14px; font-size: 13px; color: var(--text-2); }
  .lead strong { font-weight: 600; color: var(--text); }
</style>
