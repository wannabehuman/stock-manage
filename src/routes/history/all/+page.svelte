<script>
  import PageHeader from '$lib/ui/PageHeader.svelte';
  import { ArrowLeftRight, Save, Plus, Download, RefreshCw, Lightbulb } from '@lucide/svelte';
  import { onMount, onDestroy } from 'svelte';
  import { AllHistoryTable } from './allHistoryTable.js';
  import { SearchForm, ItemCdInput, ItemNmInput, DateStInput, DateEdInput, SelectInput } from '../../../lib/components/forms';
  import { SingleTon } from '../../../lib/components/commonTabulator/singleTon.js';

  // 테이블 인스턴스
  let allHistoryTable;
  const single = SingleTon.getInstance();

  onMount(() => {
    // 입출고내역 테이블 초기화
    setTimeout(() => {
      try {
        console.log('Initializing AllHistoryTable...');
        allHistoryTable = new AllHistoryTable();
        console.log('Calling init...');
        allHistoryTable.init();
        console.log('Table initialization completed');
      } catch (error) {
        console.error('Error initializing table:', error);
      }
    }, 100);
  });

  onDestroy(() => {
    // 페이지 이동 시 SingleTon 데이터 리셋
    single.resetData('saveData');
    single.resetData('activedRow');
  });

  // 구분 옵션
  const ioTypeOptions = [
    { value: '', label: '전체' },
    { value: 'IN', label: '입고' },
    { value: 'OUT', label: '출고' }
  ];
</script>

<svelte:head>
  <title>입출고내역 - 재고관리시스템</title>
  <style>
    .tabulator-row .tabulator-cell {
      border-right: 1px solid #ccc;
      border-bottom: 1px solid #ccc;
    }
  </style>
</svelte:head>

<PageHeader icon={ArrowLeftRight} title="입출고내역" crumbs={['이력']} />
<div class="page-body">
<!-- 검색 필터 -->
<div class="flex-shrink-0">
<SearchForm
  title="검색 조건"
  columns={5}
  onSearch={() => allHistoryTable?.search()}
>
  <DateStInput 
    value={allHistoryTable?.getSearchData()?.startDate || ''}
    onInput={(e) => allHistoryTable?.updateSearchData('startDate', e.target.value)}
  />
  <DateEdInput 
    value={allHistoryTable?.getSearchData()?.endDate || ''}
    onInput={(e) => allHistoryTable?.updateSearchData('endDate', e.target.value)}
  />
  <SelectInput
    label="구분"
    dataFilter="true"
    dataName="IO_TYPE"
    options={ioTypeOptions}
    value={allHistoryTable?.getSearchData()?.ioType || ''}
    onChange={(e) => allHistoryTable?.updateSearchData('ioType', e.target.value)}
  />
  <ItemCdInput
    value={allHistoryTable?.getSearchData()?.itemCode || ''}
    onInput={(e) => allHistoryTable?.updateSearchData('itemCode', e.target.value)}
    onSearch={() => allHistoryTable?.openSearchItemModal()}
  />
  <ItemNmInput
    value={allHistoryTable?.getSearchData()?.itemName || ''}
    onInput={(e) => allHistoryTable?.updateSearchData('itemName', e.target.value)}
    onSearch={() => allHistoryTable?.openSearchItemModal()}
  />

  <svelte:fragment slot="buttons">

  </svelte:fragment>
</SearchForm>
</div>

<!-- 입출고내역 테이블 -->
<div class="card table-card">
  <div class="card-head">
    <h2>입출고내역 전체보기</h2>
  </div>
  <div id="allHistoryTable" class="w-full flex-1 min-h-0"></div>
</div>
</div>
