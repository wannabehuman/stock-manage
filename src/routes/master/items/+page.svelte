<script>
  import PageHeader from '$lib/ui/PageHeader.svelte';
  import { Package, Save, Plus, Download, RefreshCw, Lightbulb } from '@lucide/svelte';
  import { onMount, onDestroy } from 'svelte';
  import { ItemsTable } from './itemsTable.js';
  import { SearchForm, ItemCdInput, ItemNmInput, ItemGrpInput } from '../../../lib/components/forms';
  import { SingleTon } from '../../../lib/components/commonTabulator/singleTon.js';

  // 테이블 인스턴스
  let itemsTable;
  const single = SingleTon.getInstance();

  onMount(() => {
    // 입고등록 테이블 초기화
    setTimeout(() => {
      try {
        itemsTable = new ItemsTable();
        itemsTable.init();
      } catch (error) {
        console.error('Error initializing table:', error);
      }
    }, 100); // 100ms 지연
  });

  onDestroy(() => {
    // 페이지 이동 시 SingleTon 데이터 리셋
    single.resetData('saveData');
    single.resetData('activedRow');
  });
</script>

<svelte:head>
  <title>품목관리 - 재고관리시스템</title>
</svelte:head>

<PageHeader icon={Package} title="품목관리" crumbs={['기준정보']} />
<div class="page-body">
<!-- 검색 필터 -->
<div class="flex-shrink-0">
<SearchForm 
  title="검색 조건"
  columns={4}
  onSearch={() => itemsTable?.search()}
>
  <ItemGrpInput
    value={ itemsTable?.getSearchData()?.itemGrpCode || ''}
    onInput={(e) => itemsTable?.updateSearchData('itemGrpCode', e.target.value)}
    onSearch={() => itemsTable?.openSearchCategoryModal()}
  />
  <ItemCdInput
    value={ itemsTable?.getSearchData()?.itemCode || ''}
    onInput={(e) => itemsTable?.updateSearchData('itemCode', e.target.value)}
    onSearch={() => itemsTable?.openSearchItemModal()}
  />
  <ItemNmInput
    value={ itemsTable?.getSearchData()?.itemName || ''}
    onInput={(e) => itemsTable?.updateSearchData('itemName', e.target.value)}
    onSearch={() => itemsTable?.openSearchItemModal()}
  />
  
  <svelte:fragment slot="buttons">
    <button type="button" class="btn btn-accent" on:click={() => itemsTable?.saveData()}>
      <Save size={14} />
      저장
    </button>
  </svelte:fragment>
</SearchForm>
</div>

<!-- 입고등록 테이블 -->
<div class="card table-card">
  <div class="card-head">
    <h2>품목관리</h2>
    <!-- 행 추가 버튼 -->
    <button type="button" class="btn btn-outline" on:click={() => {
      itemsTable?.addRow();
    }}>
      <Plus size={14} />행 추가
    </button>
  </div>
  <div id="itemsTable" class="w-full flex-1 min-h-0 overflow-x-auto"></div>
</div>
</div>