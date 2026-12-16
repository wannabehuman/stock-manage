<script>
  import PageHeader from '$lib/ui/PageHeader.svelte';
  import { Boxes, Save, Plus, Download, RefreshCw, Lightbulb } from '@lucide/svelte';
  import { onMount, onDestroy } from 'svelte';
  import { StockStatusTable } from './stockStatusTable.js';
  import { SearchForm, ItemCdInput, ItemNmInput, ItemGrpInput } from '../../../lib/components/forms';
  import { SingleTon } from '../../../lib/components/commonTabulator/singleTon.js';
  import { fetchCodeData } from '../../../lib/components/commonTabulator/codeEditor.js';

  // 테이블 인스턴스
  let stockStatusTable;
  const single = SingleTon.getInstance();

  onMount(async () => {
    // 코드 데이터 미리 로드 (429 에러 방지)
    await Promise.all([
      fetchCodeData('HERBER_KIND'),
      fetchCodeData('UNIT')
    ]);

    // 재고현황 테이블 초기화
    setTimeout(() => {
      try {
        console.log('Initializing StockStatusTable...');
        stockStatusTable = new StockStatusTable();
        console.log('Calling init...');
        stockStatusTable.init();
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
  <title>재고현황 - 재고관리시스템</title>
</svelte:head>

<PageHeader icon={Boxes} title="재고현황" crumbs={['입고']} />
<div class="page-body">
<!-- 검색 필터 -->
<div class="flex-shrink-0">
<SearchForm
  title="검색 조건"
  columns={3}
  onSearch={() => stockStatusTable?.search()}
>
  <ItemGrpInput
    value={stockStatusTable?.getSearchData()?.itemGrpCode || ''}
    onInput={(e) => stockStatusTable?.updateSearchData('itemGrpCode', e.target.value)}
  />
  <ItemCdInput
    value={stockStatusTable?.getSearchData()?.itemCode || ''}
    onInput={(e) => stockStatusTable?.updateSearchData('itemCode', e.target.value)}
    onSearch={() => stockStatusTable?.openSearchItemModal()}
  />
  <ItemNmInput
    value={stockStatusTable?.getSearchData()?.itemName || ''}
    onInput={(e) => stockStatusTable?.updateSearchData('itemName', e.target.value)}
    onSearch={() => stockStatusTable?.openSearchItemModal()}
  />

  <svelte:fragment slot="buttons">
    <button type="button" class="btn btn-outline" on:click={() => stockStatusTable?.exportToExcel()}>
      <Download size={14} />
      엑셀 다운로드
    </button>
  </svelte:fragment>
</SearchForm>
</div>

<!-- 재고현황 테이블 -->
<div class="card table-card">
  <div class="card-head">
    <div>
      <h2>재고현황</h2>
      <p>
        <Lightbulb size={12} /> 이력 컬럼의 기록 아이콘을 클릭하면 해당 품목의 입출고 이력을 확인할 수 있습니다.
      </p>
    </div>
  </div>
  <div id="stockStatusTable" class="w-full flex-1 min-h-0"></div>
</div>
</div>
