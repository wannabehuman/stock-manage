<script>
  import { X, Search, LoaderCircle } from '@lucide/svelte';
  import { createEventDispatcher, onMount, onDestroy } from 'svelte';

  // Props
  export let open = false;
  export let title = '테이블 선택';
  export let size = 'xl'; // xs, sm, md, lg, xl
  export let tableClass = null; // CommonPop 클래스
  export let tableId = 'modalTable';
  export let showSearch = true;
  export let showFooterInfo = true;
  export let confirmText = '선택';
  export let cancelText = '취소';
  export let selectionMode = 'single'; // single, multiple, none
  export let searchPlaceholder = '검색어를 입력하세요';

  const dispatch = createEventDispatcher();
  const widths = { xs: '400px', sm: '520px', md: '680px', lg: '860px', xl: '1080px' };

  // 내부 상태
  let tableInstance = null;
  let searchTerm = '';
  let selectedCount = 0;
  let totalCount = 0;
  let isLoading = false;

  // 모달이 열릴 때 테이블 초기화
  $: if (open && tableClass && !tableInstance) {
    initializeTable();
  }

  // 모달이 닫힐 때 정리
  $: if (!open && tableInstance) {
    cleanup();
  }

  async function initializeTable() {
    try {
      isLoading = true;
      
      // 테이블 클래스 인스턴스 생성
      tableInstance = new tableClass();
      
      // 모달 설정
      tableInstance.setModalSettings({
        title,
        size,
        showSearch,
        selectionMode,
        maxHeight: '400px'
      });

      // 테이블 셀렉터 설정
      tableInstance.setTbSelectorId(tableId);
      
      // 콜백 함수 설정
      tableInstance.setCallbacks({
        onSelect: handleSelect,
        onConfirm: handleConfirm,
        onCancel: handleCancel
      });

      // 테이블 초기화
      await tableInstance.init();
      
      // 초기 데이터 로드
      updateCounts();
      
      isLoading = false;
      
    } catch (error) {
      console.error('Table initialization failed:', error);
      isLoading = false;
    }
  }

  function cleanup() {
    if (tableInstance) {
      tableInstance.destroy();
      tableInstance = null;
    }
    searchTerm = '';
    selectedCount = 0;
    totalCount = 0;
  }

  function handleSearch() {
    if (tableInstance) {
      tableInstance.performSearch(searchTerm);
      updateCounts();
    }
  }

  function clearSearch() {
    searchTerm = '';
    if (tableInstance) {
      tableInstance.clearSearch();
      updateCounts();
    }
  }

  function handleSelect(selectedData, selectedRows) {
    selectedCount = Array.isArray(selectedData) ? selectedData.length : (selectedData ? 1 : 0);
    dispatch('select', { selectedData, selectedRows });
  }

  function handleConfirm() {
    const selectedData = tableInstance?.getSelectedData();
    const selectedRows = tableInstance?.getSelectedRows();
    
    dispatch('confirm', { selectedData, selectedRows });
    handleClose();
  }

  function handleCancel() {
    if (tableInstance) {
      tableInstance.cancel();
    }
    dispatch('cancel');
    handleClose();
  }

  function handleClose() {
    open = false;
    dispatch('close');
  }

  function updateCounts() {
    if (tableInstance && tableInstance._tabulator) {
      // 필터된 데이터 개수 가져오기
      const filteredData = tableInstance._tabulator.getData(true); // true = 필터된 데이터만
      totalCount = filteredData.length;
    }
  }

  // 검색어 변경 시 자동 검색 (디바운스)
  let searchTimeout;
  $: if (searchTerm !== undefined) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      handleSearch();
    }, 300);
  }

  onDestroy(() => {
    cleanup();
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
  });
</script>

<svelte:window on:keydown={(e) => open && e.key === 'Escape' && handleClose()} />

{#if open}
<div class="backdrop" on:click|self={handleClose} role="presentation">
  <div class="modal" style:width={widths[size] || widths.xl} role="dialog" aria-modal="true" aria-label={title}>
    <div class="head">
      <h3>{title}</h3>
      <button type="button" class="icon-btn" aria-label="닫기" on:click={handleClose}><X size={16} /></button>
    </div>

    <div class="body">
      <!-- 검색 영역 -->
      {#if showSearch}
        <div class="search">
          <div class="search-box">
            <Search size={14} class="search-ic" />
            <input class="input" bind:value={searchTerm} placeholder={searchPlaceholder} disabled={isLoading} />
          </div>
          {#if searchTerm}
            <button type="button" class="btn btn-sm btn-outline" on:click={clearSearch} disabled={isLoading}>초기화</button>
          {/if}
        </div>
      {/if}

      <!-- 정보 표시 -->
      {#if showFooterInfo}
        <div class="info">
          <div>
            총 <span class="num strong">{totalCount}</span>개 항목
            {#if searchTerm}('{searchTerm}' 검색 결과){/if}
          </div>
          {#if selectionMode !== 'none'}
            <div class="sel">
              선택된 항목
              <span class="badge {selectedCount > 0 ? 'badge-accent' : 'badge-gray'}">{selectedCount}</span>
            </div>
          {/if}
        </div>
      {/if}

      <!-- 로딩 상태 -->
      {#if isLoading}
        <div class="loading">
          <LoaderCircle size={20} class="tm-spin" />
          <span>테이블을 로드하는 중...</span>
        </div>
      {/if}

      <!-- 테이블 컨테이너 -->
      <div id={tableId} class="w-full"></div>

      <!-- 커스텀 콘텐츠 슬롯 -->
      <slot name="additional-content" {tableInstance} {selectedCount} {totalCount} />
    </div>

    <div class="foot">
      <div class="hint">
        {#if selectionMode === 'multiple'}
          다중 선택 가능 (Ctrl/Cmd + 클릭)
        {:else if selectionMode === 'single'}
          단일 선택 모드
        {/if}
      </div>
      <div class="actions">
        <button type="button" class="btn btn-outline" on:click={handleCancel} disabled={isLoading}>{cancelText}</button>
        {#if selectionMode !== 'none'}
          <button type="button" class="btn btn-dark" on:click={handleConfirm} disabled={selectedCount === 0 || isLoading}>
            {confirmText}
            {#if selectedCount > 0}<span class="num">({selectedCount})</span>{/if}
          </button>
        {/if}
      </div>
    </div>
  </div>
</div>
{/if}

<style>
  .backdrop { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 24px; background: rgba(9,9,11,.4); animation: fade .18s ease-out; }
  .modal { display: flex; flex-direction: column; max-width: calc(100vw - 48px); max-height: calc(100vh - 48px); background: var(--bg); border: 1px solid var(--border-strong); border-radius: 8px; box-shadow: var(--shadow-pop); overflow: hidden; animation: pop .32s cubic-bezier(.34,1.45,.64,1); }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 48px; padding: 0 12px 0 20px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
  .head h3 { margin: 0; font-size: 15px; font-weight: 600; }
  .body { flex: 1; min-height: 0; overflow: auto; display: flex; flex-direction: column; gap: 12px; padding: 16px 20px; }
  .foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--border); flex-shrink: 0; }
  .actions { display: flex; gap: 8px; }
  .hint { font-size: 12px; color: var(--text-3); }
  .search { display: flex; gap: 8px; }
  .search-box { position: relative; flex: 1; }
  .search-box .input { padding-left: 30px; }
  .search-box :global(.search-ic) { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--text-3); pointer-events: none; }
  .info { display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--text-2); }
  .strong { font-weight: 600; color: var(--text); }
  .sel { display: flex; align-items: center; gap: 6px; }
  .loading { display: flex; align-items: center; justify-content: center; gap: 8px; height: 240px; font-size: 13px; color: var(--text-3); }
  .loading :global(.tm-spin) { animation: spin .8s linear infinite; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes pop { from { opacity: 0; transform: scale(.96); } }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* 팝업 테이블은 행 클릭으로 선택 */
  :global(#modalTable .tabulator-row) { cursor: pointer; }
</style>
