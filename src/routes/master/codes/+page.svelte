<script>
  import PageHeader from '$lib/ui/PageHeader.svelte';
  import { Tags, Save, Plus, Download, RefreshCw, Lightbulb } from '@lucide/svelte';
  import { onMount, onDestroy } from 'svelte';
  import { CodesTable } from './codesTable.js';
  import { SingleTon } from '../../../lib/components/commonTabulator/singleTon.js';
  // import { CodesTable2 } from './codesTable2.js';

  // 테이블 인스턴스
  let codesTable;
  // let codesTable2;
  const single = SingleTon.getInstance();

  onMount(() => {
    // 기초코드 테이블 초기화
    setTimeout(() => {
      try {
        console.log('Initializing CodesTable...');
        codesTable = new CodesTable();

        console.log('Calling init...');
        codesTable.init();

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
  <title>기초코드관리 - 재고관리시스템</title>
</svelte:head>

<PageHeader icon={Tags} title="기초코드관리" crumbs={['기준정보']} />
<div class="page-body">
<!-- 상단 버튼 영역 -->
<div class="flex-shrink-0 mb-4">
  <div class="flex gap-2 justify-end">
    <!-- <button type="button" class="btn btn-accent" on:click={() => {
      codesTable?.saveData();
      codesTable?.codesTable2?.saveData();
    }}>
      <Save size={14} /> 저장
    </button> -->
  </div>
</div>

<!-- 코드 그룹/상세 테이블 -->
<div class="card table-card">
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0">
    <!-- 대분류 (코드 그룹) -->
    <div class="flex flex-col min-w-0">
      <div class="card-head">
        <h2>대분류 (코드그룹)</h2>
        <div class='flex gap-2 flex-shrink-0'>
          <button type="button" class="btn btn-outline" on:click={() => {
            console.log('Add row button clicked, codesTable:', codesTable);
            codesTable?.addRow();
          }}>
            <Plus size={14} />행 추가
          </button>
          <button type="button" class="btn btn-accent" on:click={() => {
            codesTable?.saveData();
            // codesTable?.codesTable2?.saveData();
          }}>
            <Save size={14} /> 저장
          </button>
        </div>
      </div>
      <div id="codesTable" class="w-full flex-1 min-h-0 overflow-auto"></div>
    </div>

    <!-- 소분류 (코드 상세) -->
    <div class="flex flex-col min-w-0">
      <div class="card-head">
        <h2>소분류 (코드상세)</h2>
        <div class='flex gap-2 flex-shrink-0'>
          <button type="button" class="btn btn-outline" on:click={() => {
            // console.log('Add row button clicked, codesTable2:', codesTable2);
            codesTable.addRow2();
          }}>
            <Plus size={14} />행 추가
          </button>
          <button type="button" class="btn btn-accent" on:click={() => {
            // codesTable?.saveData();
          codesTable?.codesTable2?.saveData();
        }}>
          <Save size={14} /> 저장
        </button>
        </div>
      </div>
      <div id="codesTable2" class="w-full flex-1 min-h-0 overflow-auto"></div>
    </div>
  </div>
</div>
</div>