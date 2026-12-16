<script>
  import PageHeader from '$lib/ui/PageHeader.svelte';
  import { ClipboardList, Save, Plus, Download, RefreshCw, Lightbulb } from '@lucide/svelte';
  import { onMount, onDestroy } from 'svelte';
  import { OutboundHistoryTable } from './outboundHistoryTable.js';
  import { SearchForm, ItemCdInput, ItemNmInput, MonthInput } from '../../../lib/components/forms';
  import { SingleTon } from '../../../lib/components/commonTabulator/singleTon.js';

  // 테이블 인스턴스
  let outboundHistoryTable;
  const single = SingleTon.getInstance();

  onMount(() => {
    // 출고이력 테이블 초기화
    setTimeout(() => {
      try {
        console.log('Initializing OutboundHistoryTable...');
        outboundHistoryTable = new OutboundHistoryTable();
        console.log('Calling init...');
        outboundHistoryTable.init();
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
  <title>출고이력조회 - 재고관리시스템</title>
  <style>
    .tabulator-row .tabulator-cell {
      border-right: 1px solid #ccc;
      border-bottom: 1px solid #ccc;
    }
  </style>
</svelte:head>

<PageHeader icon={ClipboardList} title="출고이력조회" crumbs={['출고']} />
<div class="page-body">
<!-- 검색 필터 -->
<div class="flex-shrink-0">
<SearchForm
  title="검색 조건"
  columns={3}
  onSearch={() => outboundHistoryTable?.search()}
>
  <MonthInput
    label="조회년월"
    value={outboundHistoryTable?.getSearchData()?.month || ''}
    onInput={(e) => outboundHistoryTable?.updateSearchData('month', e.target.value)}
  />
  <ItemCdInput
    value={outboundHistoryTable?.getSearchData()?.itemCode || ''}
    onInput={(e) => outboundHistoryTable?.updateSearchData('itemCode', e.target.value)}
  />
  <ItemNmInput
    value={outboundHistoryTable?.getSearchData()?.itemName || ''}
    onInput={(e) => outboundHistoryTable?.updateSearchData('itemName', e.target.value)}
  />
</SearchForm>
</div>

<!-- 출고이력 테이블 -->
<div class="card table-card">
  <div class="card-head">
    <h2>출고이력조회</h2>
  </div>
  <div id="outboundHistoryTable" class="w-full flex-1 min-h-0"></div>
</div>
</div>