<script>
  import PageHeader from '$lib/ui/PageHeader.svelte';
  import { PackageCheck, Save, Plus, Download, RefreshCw, Lightbulb } from '@lucide/svelte';
  import { onMount, onDestroy } from 'svelte';
  import { CurrentStockTable } from './currentStockTable.js';
  import { SingleTon } from '../../../lib/components/commonTabulator/singleTon.js';
  import SearchForm from '../../../lib/components/forms/SearchForm.svelte';

  // 테이블 인스턴스
  let currentStockTable;
  const single = SingleTon.getInstance();

  // 검색 조건
  let searchData = {
    stock_code: '',
    stock_name: '',
    category: ''
  };

  onMount(() => {
    // 테이블 초기화
    setTimeout(() => {
      try {
        console.log('Initializing CurrentStockTable...');
        currentStockTable = new CurrentStockTable();
        currentStockTable.init();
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

  // // 검색 실행
  // function handleSearch() {
  //   if (currentStockTable && currentStockTable._tabulator) {
  //     // 필터 조건 생성
  //     const filters = [];

  //     if (searchData.stock_code) {
  //       filters.push({ field: 'stock_code', type: 'like', value: searchData.stock_code });
  //     }
  //     if (searchData.stock_name) {
  //       filters.push({ field: 'stock_name', type: 'like', value: searchData.stock_name });
  //     }
  //     if (searchData.category) {
  //       filters.push({ field: 'category', type: 'like', value: searchData.category });
  //     }

  //     // 필터 적용
  //     if (filters.length > 0) {
  //       currentStockTable._tabulator.setFilter(filters);
  //     } else {
  //       currentStockTable._tabulator.clearFilter();
  //     }
  //   }
  // }

  // 새로고침
  function handleRefresh() {
    if (currentStockTable) {
      searchData = { stock_code: '', stock_name: '', category: '' };
      currentStockTable.search();
    }
  }
</script>

<svelte:head>
  <title>현재고조회 - 재고관리시스템</title>
</svelte:head>

<PageHeader icon={PackageCheck} title="현재고" crumbs={['입고']} />
<div class="page-body">
<!-- 현재고 테이블 -->
<div class="card table-card">
  <div class="card-head">
    <h2>
      현재고 조회
    </h2>
    <div class="flex gap-2 flex-shrink-0">
      <button type="button" class="btn btn-accent" on:click={handleRefresh}>
        <RefreshCw size={14} />
        새로고침
      </button>
    </div>
  </div>
  <div id="currentStockTable" class="w-full flex-1 min-h-0 overflow-x-auto"></div>
</div>
</div>