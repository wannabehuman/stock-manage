<!-- Lucian UX/UI Prompt #436 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#436 -->
<!-- Lucian UX/UI Prompt #036 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#036 -->
<script>
  import { UserCog, UserPlus, Search, ShieldBan, Info } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import Select from '$lib/ui/Select.svelte';
  import { goto } from '$app/navigation';
  import PageHeader from '$lib/ui/PageHeader.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import DeleteConfirm from '$lib/ui/DeleteConfirm.svelte';
  import PasswordMeter from '$lib/ui/PasswordMeter.svelte';
  import { toast } from '$lib/ui/toast.js';
  import { CommonTable } from '$lib/components/commonTabulator/commonTable.js';

  // 권한 체크
  let currentUser = null;
  let hasAdminAccess = false;

  // 사용자 데이터
  let users = [];
  let filteredUsers = [];
  let searchTerm = '';

  // 모달 상태
  let showUserModal = false;
  let modalMode = 'add'; // 'add' | 'edit'
  let editingUser = null;
  let modalLoading = false;
  let validationErrors = {};

  // 사용자 폼 데이터
  let userFormData = {
    username: '',
    email: '',
    name: '',
    role: 'user',
    department: '',
    isActive: true,
    password: '',
    confirmPassword: ''
  };

  // 폼 필드 정의
  const userFormFields = [
    {
      name: 'username',
      type: 'input',
      label: '사용자명',
      placeholder: '사용자명을 입력하세요',
      required: true
    },
    {
      name: 'email',
      type: 'email',
      label: '이메일',
      placeholder: '이메일을 입력하세요',
      required: true
    },
    {
      name: 'name',
      type: 'input',
      label: '이름',
      placeholder: '이름을 입력하세요',
      required: true
    },
    {
      name: 'role',
      type: 'select',
      label: '권한',
      placeholder: '권한을 선택하세요',
      required: true,
      options: [
        { value: 'admin', name: '관리자' },
        { value: 'manager', name: '매니저' },
        { value: 'user', name: '일반사용자' }
      ]
    },
    {
      name: 'department',
      type: 'select',
      label: '부서',
      placeholder: '부서를 선택하세요',
      required: false,
      options: [
        { value: 'it', name: 'IT팀' },
        { value: 'sales', name: '영업팀' },
        { value: 'logistics', name: '물류팀' },
        { value: 'accounting', name: '회계팀' }
      ]
    },
    {
      name: 'password',
      type: 'input',
      inputType: 'password',
      label: '비밀번호',
      placeholder: '비밀번호를 입력하세요',
      required: true
    },
    {
      name: 'confirmPassword',
      type: 'input',
      inputType: 'password',
      label: '비밀번호 확인',
      placeholder: '비밀번호를 다시 입력하세요',
      required: true
    },
    {
      name: 'isActive',
      type: 'checkbox',
      label: '활성 상태',
      defaultValue: true
    }
  ];

  // 테이블 클래스
  class UserTable extends CommonTable {
    constructor() {
      super();
      
      const fields = [
        { field: "id", title: "ID", width: 80, headerFilter: false },
        { field: "username", title: "사용자명", width: 120, headerFilter: true },
        { field: "name", title: "이름", width: 100, headerFilter: true },
        { field: "email", title: "이메일", width: 200, headerFilter: true },
        { 
          field: "role", 
          title: "권한", 
          width: 100,
          formatter: (cell) => {
            const value = cell.getValue();
            const roleMap = {
              'admin': '<span class="badge badge-accent">관리자</span>',
              'manager': '<span class="badge badge-blue">매니저</span>',
              'user': '<span class="badge badge-gray">일반사용자</span>'
            };
            return roleMap[value] || value;
          }
        },
        { field: "department", title: "부서", width: 100 },
        { 
          field: "isActive", 
          title: "상태", 
          width: 80,
          formatter: (cell) => {
            const value = cell.getValue();
            return value
              ? '<span class="status status-green">활성</span>'
              : '<span class="status status-gray">비활성</span>';
          }
        },
        { field: "lastLogin", title: "최근 로그인", width: 140 },
        {
          field: "actions",
          title: "작업",
          width: 120,
          headerFilter: false,
          formatter: (cell) => {
            const rowData = cell.getRow().getData();
            return `
              <div style="display:flex;gap:4px">
                <button class="edit-btn btn btn-sm btn-outline" data-id="${rowData.id}">수정</button>
                <button class="delete-btn btn btn-sm btn-red" data-id="${rowData.id}">삭제</button>
              </div>
            `;
          }
        }
      ];
      
      this.setFields(fields);
      this.setTableName('사용자 관리');
    }

    async init() {
      const settings = {
        height: "100%",
        layout: "fitColumns",
        pagination: true,
        paginationSize: 15,
        responsiveLayout: "hide",
        placeholder: "사용자 데이터가 없습니다.",
        headerFilterPlaceholder: "검색...",
      };

      this.setCtbSetting(settings);
      await super.init();

      // 버튼 이벤트 설정
      if (this._tabulator) {
        this._tabulator.on("cellClick", (e, cell) => {
          const target = e.target;
          if (target.classList.contains('edit-btn')) {
            const userId = parseInt(target.dataset.id);
            editUser(userId);
          } else if (target.classList.contains('delete-btn')) {
            const userId = parseInt(target.dataset.id);
            deleteUser(userId);
          }
        });
      }
    }
  }

  let userTable = null;

  // 권한 체크 함수
  function checkAdminAccess() {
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

  // 샘플 사용자 데이터 생성
  function generateSampleUsers() {
    return [
      {
        id: 1,
        username: 'admin',
        name: '관리자',
        email: 'admin@company.com',
        role: 'admin',
        department: 'it',
        isActive: true,
        lastLogin: '2024-10-03 09:15:32',
        createdAt: '2024-01-01'
      },
      {
        id: 2,
        username: 'kim.manager',
        name: '김매니저',
        email: 'kim.manager@company.com',
        role: 'manager',
        department: 'logistics',
        isActive: true,
        lastLogin: '2024-10-02 16:42:15',
        createdAt: '2024-02-15'
      },
      {
        id: 3,
        username: 'lee.user',
        name: '이사용자',
        email: 'lee.user@company.com',
        role: 'user',
        department: 'sales',
        isActive: true,
        lastLogin: '2024-10-01 14:20:08',
        createdAt: '2024-03-10'
      },
      {
        id: 4,
        username: 'park.user',
        name: '박사용자',
        email: 'park.user@company.com',
        role: 'user',
        department: 'accounting',
        isActive: false,
        lastLogin: '2024-09-28 11:35:42',
        createdAt: '2024-04-20'
      },
      {
        id: 5,
        username: 'choi.manager',
        name: '최매니저',
        email: 'choi.manager@company.com',
        role: 'manager',
        department: 'sales',
        isActive: true,
        lastLogin: '2024-10-03 08:45:21',
        createdAt: '2024-05-05'
      }
    ];
  }

  // 사용자 추가 모달 열기
  function openAddUserModal() {
    modalMode = 'add';
    editingUser = null;
    userFormData = {
      username: '',
      email: '',
      name: '',
      role: 'user',
      department: '',
      isActive: true,
      password: '',
      confirmPassword: ''
    };
    validationErrors = {};
    showUserModal = true;
  }

  // 사용자 수정 모달 열기
  function editUser(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    modalMode = 'edit';
    editingUser = user;
    userFormData = {
      username: user.username,
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department,
      isActive: user.isActive,
      password: '',
      confirmPassword: ''
    };
    validationErrors = {};
    showUserModal = true;
  }

  // 사용자 삭제
  function deleteUser(userId) {
    if (userId === 1) {
      toast('기본 관리자 계정은 삭제할 수 없습니다.', 'error');
      return;
    }

    // 확인은 DeleteConfirm(#436) 모달에서 받는다
    deleteTarget = users.find(u => u.id === userId) || null;
    showDeleteConfirm = true;
  }

  let deleteTarget = null;
  let showDeleteConfirm = false;
  function confirmDelete() {
    const userId = deleteTarget?.id;
    users = users.filter(user => user.id !== userId);
    updateTable();
    toast('사용자를 삭제했어요', 'ok');
  }

  // 폼 제출 처리
  function handleUserSubmit(event) {
    const data = event.detail;
    validationErrors = {};

    // 유효성 검사
    if (!data.username) validationErrors.username = '사용자명을 입력하세요.';
    if (!data.email) validationErrors.email = '이메일을 입력하세요.';
    if (!data.name) validationErrors.name = '이름을 입력하세요.';
    if (!data.role) validationErrors.role = '권한을 선택하세요.';
    
    if (modalMode === 'add' || data.password) {
      if (!data.password) validationErrors.password = '비밀번호를 입력하세요.';
      if (data.password !== data.confirmPassword) {
        validationErrors.confirmPassword = '비밀번호가 일치하지 않습니다.';
      }
    }

    // 사용자명 중복 체크 (추가 모드이거나 기존과 다른 사용자명인 경우)
    if (modalMode === 'add' || (editingUser && editingUser.username !== data.username)) {
      if (users.some(user => user.username === data.username)) {
        validationErrors.username = '이미 존재하는 사용자명입니다.';
      }
    }

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    modalLoading = true;

    // API 호출 시뮬레이션
    setTimeout(() => {
      if (modalMode === 'add') {
        // 새 사용자 추가
        const newUser = {
          id: Math.max(...users.map(u => u.id)) + 1,
          username: data.username,
          name: data.name,
          email: data.email,
          role: data.role,
          department: data.department,
          isActive: data.isActive,
          lastLogin: '-',
          createdAt: new Date().toISOString().split('T')[0]
        };
        users = [...users, newUser];
      } else {
        // 기존 사용자 수정
        users = users.map(user => 
          user.id === editingUser.id 
            ? { ...user, ...data, password: undefined, confirmPassword: undefined }
            : user
        );
      }

      updateTable();
      modalLoading = false;
      showUserModal = false;
      toast(modalMode === 'add' ? '사용자를 추가했어요' : '사용자 정보를 수정했어요', 'ok');

    }, 1000);
  }

  // 모달 취소
  function handleUserCancel() {
    showUserModal = false;
    validationErrors = {};
  }

  // 테이블 업데이트
  function updateTable() {
    if (userTable && userTable._tabulator) {
      userTable.setData(users);
    }
  }

  // 검색 처리
  function handleSearch() {
    if (userTable && userTable._tabulator) {
      if (searchTerm) {
        userTable._tabulator.setFilter([
          {field: "username", type: "like", value: searchTerm},
          {field: "name", type: "like", value: searchTerm},
          {field: "email", type: "like", value: searchTerm}
        ], "or");
      } else {
        userTable._tabulator.clearFilter();
      }
    }
  }

  // 검색어 변경 시 자동 검색
  $: if (searchTerm !== undefined) {
    handleSearch();
  }

  onMount(async () => {
    if (!checkAdminAccess()) return;

    // 샘플 데이터 로드
    users = generateSampleUsers();

    // 테이블 초기화
    userTable = new UserTable();
    userTable.setTbSelectorId('userTable');
    await userTable.init();
    userTable.setData(users);
  });
</script>

<svelte:head>
  <title>회원관리 - 재고관리시스템</title>
</svelte:head>

{#if !hasAdminAccess}
  <div class="nodata denied">
    <span class="empty-ic"><ShieldBan size={22} /></span>
    <strong>접근 권한이 없습니다</strong>
    <span>관리자만 이 페이지에 접근할 수 있습니다.</span>
  </div>
{:else}
  <div class="page">
    <PageHeader icon={UserCog} title="회원관리" crumbs={['사용자관리']} desc="사용자 계정과 권한을 관리합니다">
      <button class="btn btn-accent" on:click={openAddUserModal}><UserPlus size={14} />사용자 추가</button>
    </PageHeader>

    <div class="page-body">
      <div class="toolbar">
        <div class="search">
          <Search size={14} />
          <input class="input" bind:value={searchTerm} placeholder="사용자명, 이름, 이메일로 검색" aria-label="사용자 검색" />
        </div>
      </div>
      <div class="tbl-host">
        <div id="userTable"></div>
      </div>
    </div>
  </div>

  <!-- 사용자 추가/수정 모달 -->
  <Dialog title={modalMode === 'add' ? '사용자 추가' : '사용자 수정'} open={showUserModal} width="480px" on:close={handleUserCancel}>
    <form id="userForm" class="stack" novalidate on:submit|preventDefault={() => handleUserSubmit({ detail: { ...userFormData } })}>
      {#if modalMode === 'edit'}
        <p class="note"><Info size={14} />비밀번호를 변경하지 않으려면 비밀번호 필드를 비워두세요.</p>
      {/if}
      {#each userFormFields as field (field.name)}
        {#if field.type === 'checkbox'}
          <label class="sw-row">
            <input type="checkbox" class="switch" bind:checked={userFormData[field.name]} disabled={modalLoading} />
            {field.label}
          </label>
        {:else if field.name === 'password'}
          <PasswordMeter id={field.name} label="{field.label}{field.required && modalMode === 'add' ? ' *' : ''}"
            bind:value={userFormData[field.name]} placeholder={field.placeholder} />
        {:else}
          <div class="field">
            <label for={field.name}>{field.label}{#if field.required && !(modalMode === 'edit' && field.inputType === 'password')}<em> *</em>{/if}</label>
            {#if field.type === 'select'}
              <Select id={field.name} invalid={!!validationErrors[field.name]} bind:value={userFormData[field.name]} disabled={modalLoading}
                placeholder={field.placeholder || '선택하세요'} options={field.options.map((o) => ({ value: o.value, label: o.name }))} />
            {:else if field.inputType === 'password'}
              <input id={field.name} class="input" class:bad={validationErrors[field.name]} type="password" autocomplete="new-password"
                bind:value={userFormData[field.name]} placeholder={field.placeholder} disabled={modalLoading} />
            {:else if field.type === 'email'}
              <input id={field.name} class="input" class:bad={validationErrors[field.name]} type="email"
                bind:value={userFormData[field.name]} placeholder={field.placeholder} disabled={modalLoading} />
            {:else}
              <input id={field.name} class="input" class:bad={validationErrors[field.name]} type="text"
                bind:value={userFormData[field.name]} placeholder={field.placeholder} disabled={modalLoading} />
            {/if}
          </div>
        {/if}
        {#if validationErrors[field.name]}<p class="err">{validationErrors[field.name]}</p>{/if}
      {/each}
    </form>
    <svelte:fragment slot="footer">
      <button class="btn btn-outline" on:click={handleUserCancel} disabled={modalLoading}>취소</button>
      <button class="btn btn-dark" type="submit" form="userForm" disabled={modalLoading}>
        {modalLoading ? '저장 중…' : modalMode === 'add' ? '추가' : '수정'}
      </button>
    </svelte:fragment>
  </Dialog>

  <!-- 삭제 확인 (#436) -->
  <DeleteConfirm
    bind:open={showDeleteConfirm}
    title="사용자를 삭제할까요?"
    desc={deleteTarget ? `‘${deleteTarget.username}’ 계정이 지워지고, 되돌릴 수 없어요.` : ''}
    onConfirm={confirmDelete}
  />
{/if}

<style>
  .page { display: flex; flex-direction: column; height: 100%; min-height: 0; }
  .denied { height: 100%; flex-direction: column; gap: 8px; }
  .denied strong { margin-top: 4px; font-size: 14px; font-weight: 600; color: var(--text); }
  .search { position: relative; width: 320px; max-width: 100%; color: var(--text-3); }
  .search :global(svg) { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; }
  .search .input { padding-left: 32px; }
  .tbl-host { flex: 1; min-height: 0; }
  .tbl-host > div { height: 100%; }
  .stack { display: flex; flex-direction: column; gap: 12px; }
  .note { display: flex; align-items: center; gap: 6px; margin: 0; padding: 8px 10px; border-radius: var(--radius); background: var(--bg-sub); box-shadow: inset 0 0 0 1px var(--border); font-size: 12px; color: var(--text-2); }
  .sw-row { display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; }
  .err { margin: -8px 0 0; font-size: 12px; color: var(--red); }
  .input.bad { border-color: var(--red); }
  em { font-style: normal; color: var(--red); }
</style>
