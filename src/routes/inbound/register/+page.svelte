<script>
  import PageHeader from '$lib/ui/PageHeader.svelte';
  import { PackagePlus, Save, Plus, Download, RefreshCw, Lightbulb } from '@lucide/svelte';
  import { onMount, onDestroy } from 'svelte';
  import { InboundRegisterTable } from './inboundRegisterTable.js';
  import { SearchForm, ItemCdInput, ItemNmInput, DateStInput, DateEdInput } from '../../../lib/components/forms';
  import { SingleTon } from '../../../lib/components/commonTabulator/singleTon.js';

  // 테이블 인스턴스
  let inboundTable;
  const single = SingleTon.getInstance();

  onMount(() => {
    // 입고등록 테이블 초기화
    setTimeout(() => {
      try {
        console.log('Initializing InboundRegisterTable...');
        inboundTable = new InboundRegisterTable();
        console.log('Calling init...');
        inboundTable.init();
        console.log('Table initialization completed');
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
  <title>입고등록 - 재고관리시스템</title>
</svelte:head>

<PageHeader icon={PackagePlus} title="입고등록" crumbs={['입고']} />
<div class="page-body">
<!-- 검색 필터 -->
<div class="flex-shrink-0">
<SearchForm 
  title="검색 조건"
  columns={4}
  onSearch={() => inboundTable?.search()}
>
  <DateStInput 
    value={inboundTable?.getSearchData()?.startDate || ''}
    onInput={(e) => inboundTable?.updateSearchData('startDate', e.target.value)}
  />
  <DateEdInput 
    value={inboundTable?.getSearchData()?.endDate || ''}
    onInput={(e) => inboundTable?.updateSearchData('endDate', e.target.value)}
  />
  <ItemCdInput
    value={inboundTable?.getSearchData()?.itemCode || ''}
    onInput={(e) => inboundTable?.updateSearchData('itemCode', e.target.value)}
    onSearch={() => inboundTable?.openSearchItemModal()}
  />
  <ItemNmInput
    value={inboundTable?.getSearchData()?.itemName || ''}
    onInput={(e) => inboundTable?.updateSearchData('itemName', e.target.value)}
    onSearch={() => inboundTable?.openSearchItemModal()}
  />
  
  <svelte:fragment slot="buttons">
    <button type="button" class="btn btn-accent" on:click={() => inboundTable?.saveData()}>
      <Save size={14} />
      저장
    </button>
  </svelte:fragment>
</SearchForm>
</div>

<!-- 입고등록 테이블 -->
<div class="card table-card">
  <div class="card-head">
    <h2>입고 목록</h2>
    <!-- 행 추가 버튼 -->
    <button type="button" class="btn btn-outline" on:click={() => {
      console.log('Add row button clicked, inboundTable:', inboundTable);
      inboundTable?.addRow();
    }}>
      <Plus size={14} />행 추가
    </button>
  </div>
  <div id="inboundTable" class="w-full flex-1 min-h-0"></div>
</div>
</div>