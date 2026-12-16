<script>
  import { UserCheck, Check, X, RefreshCw, Inbox, ShieldBan, Users } from '@lucide/svelte';
  import PageHeader from '$lib/ui/PageHeader.svelte';
  import { toast } from '$lib/ui/toast.js';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';

  // 권한 체크
  let currentUser = null;
  let hasAdminAccess = false;

  // 사용자 데이터
  let pendingUsers = [];
  let allUsers = [];
  let loading = false;
  let errorMessage = '';

  // 권한 체크 함수
  function checkAdminAccess() {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      goto('/login');
      return false;
    }

    const userStr = localStorage.getItem('user');
    if (!userStr) {
      goto('/login');
      return false;
    }

    currentUser = JSON.parse(userStr);
    hasAdminAccess = currentUser.role === 'admin';

    if (!hasAdminAccess) {
      goto('/');
      return false;
    }

    return true;
  }

  // 승인 대기 사용자 목록 조회
  async function loadPendingUsers() {
    loading = true;
    errorMessage = '';

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/users/pending', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        pendingUsers = await response.json();
      } else {
        errorMessage = '승인 대기 사용자 목록을 불러오는데 실패했습니다.';
      }
    } catch (error) {
      console.error('Error loading pending users:', error);
      errorMessage = '승인 대기 사용자 목록을 불러오는데 실패했습니다.';
    } finally {
      loading = false;
    }
  }

  // 전체 사용자 목록 조회
  async function loadAllUsers() {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        allUsers = await response.json();
      }
    } catch (error) {
      console.error('Error loading all users:', error);
    }
  }

  // 사용자 승인
  async function approveUser(userId) {
    if (!confirm('이 사용자를 승인하시겠습니까?')) {
      return;
    }

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/users/approve', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: userId,
          status: 'active',
          approvedBy: currentUser.id
        })
      });

      if (response.ok) {
        toast('사용자를 승인했어요', 'ok');
        await loadPendingUsers();
        await loadAllUsers();
      } else {
        const result = await response.json();
        toast(result.message || '사용자 승인에 실패했습니다.', 'error');
      }
    } catch (error) {
      console.error('Error approving user:', error);
      toast('사용자 승인에 실패했습니다.', 'error');
    }
  }

  // 사용자 거부
  async function rejectUser(userId) {
    if (!confirm('이 사용자를 거부하시겠습니까?')) {
      return;
    }

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/users/approve', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: userId,
          status: 'rejected',
          approvedBy: currentUser.id
        })
      });

      if (response.ok) {
        toast('사용자를 거부했어요', 'info');
        await loadPendingUsers();
        await loadAllUsers();
      } else {
        const result = await response.json();
        toast(result.message || '사용자 거부에 실패했습니다.', 'error');
      }
    } catch (error) {
      console.error('Error rejecting user:', error);
      toast('사용자 거부에 실패했습니다.', 'error');
    }
  }

  // 새로고침
  async function handleRefresh() {
    await loadPendingUsers();
    await loadAllUsers();
  }

  // 역할 표시 포맷
  function getRoleBadge(role) {
    if (role === 'admin') {
      return { color: 'red', text: '관리자' };
    } else {
      return { color: 'blue', text: '사용자' };
    }
  }

  // 상태 표시 포맷
  function getStatusBadge(status) {
    if (status === 'active') {
      return { color: 'green', text: '활성' };
    } else if (status === 'pending') {
      return { color: 'yellow', text: '대기' };
    } else {
      return { color: 'red', text: '거부' };
    }
  }

  // 로딩 실패는 토스트로 알린다
  $: if (errorMessage) toast(errorMessage, 'error');

  const STATUS_CLASS = { green: 'status-green', yellow: 'status-accent', red: 'status-red' };

  onMount(async () => {
    if (!checkAdminAccess()) return;
    await loadPendingUsers();
    await loadAllUsers();
  });
</script>

<svelte:head>
  <title>회원승인 - 재고관리시스템</title>
</svelte:head>

{#if !hasAdminAccess}
  <div class="nodata denied">
    <span class="empty-ic"><ShieldBan size={22} /></span>
    <strong>접근 권한이 없습니다</strong>
    <span>관리자만 이 페이지에 접근할 수 있습니다.</span>
  </div>
{:else}
  <div class="page">
    <PageHeader icon={UserCheck} title="회원승인" crumbs={['사용자관리']} desc="가입 신청을 승인하거나 거부합니다">
      <button class="btn btn-outline" on:click={handleRefresh} disabled={loading}>
        <span class="spin" class:on={loading}><RefreshCw size={14} /></span>새로고침
      </button>
    </PageHeader>

    <div class="page-body">
      <!-- 승인 대기 사용자 -->
      <section class="card pending">
        <div class="sec-head">
          <strong>승인 대기</strong>
          <span class="badge {pendingUsers.length ? 'badge-accent' : 'badge-gray'} num">{pendingUsers.length}</span>
        </div>

        {#if loading}
          <div class="nodata empty">불러오는 중…</div>
        {:else if pendingUsers.length === 0}
          <div class="nodata empty">
            <span class="empty-ic"><Inbox size={18} /></span>
            {errorMessage || '승인 대기 중인 사용자가 없습니다.'}
          </div>
        {:else}
          <div class="tbl-wrap">
            <table class="tbl">
              <thead>
                <tr><th>사용자명</th><th>이름</th><th>이메일</th><th>역할</th><th>가입일</th><th class="r">작업</th></tr>
              </thead>
              <tbody>
                {#each pendingUsers as user (user.id)}
                  <tr>
                    <td class="mono">{user.username}</td>
                    <td>{user.name}</td>
                    <td class="t2">{user.email || '-'}</td>
                    <td><span class="badge badge-{getRoleBadge(user.role).color}">{getRoleBadge(user.role).text}</span></td>
                    <td class="num t2">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td class="r">
                      <div class="acts">
                        <button class="btn btn-sm btn-green" on:click={() => approveUser(user.id)}><Check size={13} />승인</button>
                        <button class="btn btn-sm btn-red" on:click={() => rejectUser(user.id)}><X size={13} />거부</button>
                      </div>
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      </section>

      <!-- 전체 사용자 목록 -->
      <section class="card all">
        <div class="sec-head">
          <strong>전체 사용자</strong>
          <span class="badge badge-gray num">{allUsers.length}</span>
        </div>

        {#if allUsers.length === 0}
          <div class="nodata empty">
            <span class="empty-ic"><Users size={18} /></span>
            등록된 사용자가 없습니다.
          </div>
        {:else}
          <div class="tbl-wrap fill">
            <table class="tbl">
              <thead>
                <tr><th>사용자명</th><th>이름</th><th>이메일</th><th>역할</th><th>상태</th><th>가입일</th><th>승인일</th></tr>
              </thead>
              <tbody>
                {#each allUsers as user (user.id)}
                  <tr>
                    <td class="mono">{user.username}</td>
                    <td>{user.name}</td>
                    <td class="t2">{user.email || '-'}</td>
                    <td><span class="badge badge-{getRoleBadge(user.role).color}">{getRoleBadge(user.role).text}</span></td>
                    <td><span class="status {STATUS_CLASS[getStatusBadge(user.status).color]}">{getStatusBadge(user.status).text}</span></td>
                    <td class="num t2">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td class="num t2">{user.approvedAt ? new Date(user.approvedAt).toLocaleDateString() : '-'}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      </section>
    </div>
  </div>
{/if}

<style>
  .page { display: flex; flex-direction: column; height: 100%; min-height: 0; }
  .denied { height: 100%; flex-direction: column; gap: 8px; }
  .denied strong { margin-top: 4px; font-size: 14px; font-weight: 600; color: var(--text); }
  .card { display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
  .pending { flex-shrink: 0; max-height: 45%; }
  .all { flex: 1; }
  .sec-head { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
  .sec-head strong { font-size: 13px; font-weight: 600; }
  .empty { flex-direction: column; gap: 10px; padding: 36px 24px; }
  .empty .empty-ic { width: 40px; height: 40px; }
  .tbl-wrap { overflow: auto; min-height: 0; }
  .tbl-wrap.fill { flex: 1; }
  .tbl { width: 100%; border-collapse: collapse; font-size: 13px; }
  .tbl th { position: sticky; top: 0; z-index: 1; height: 32px; padding: 0 12px; text-align: left; font-size: 12px; font-weight: 500; color: var(--text-3); background: var(--bg-sub); border-bottom: 1px solid var(--border); white-space: nowrap; }
  .tbl td { height: 40px; padding: 0 12px; border-bottom: 1px solid var(--border); white-space: nowrap; }
  .tbl tbody tr { transition: background .12s; }
  .tbl tbody tr:hover { background: var(--bg-sub); }
  .tbl tbody tr:last-child td { border-bottom: 0; }
  .r { text-align: right !important; }
  .t2 { color: var(--text-2); }
  .acts { display: inline-flex; gap: 6px; }
  .spin { display: inline-flex; }
  .spin.on { animation: spin .8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>
