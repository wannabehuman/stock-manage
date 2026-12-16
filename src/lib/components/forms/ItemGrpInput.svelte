<script>
    import { onMount } from 'svelte';
    import Select from '$lib/ui/Select.svelte';

    // Props
    export let id = 'itemGrpCode';
    export let label = '카테고리';
    export let value = '';
    export let placeholder = '카테고리 선택';
    export let required = false;
    export let disabled = false;
    export let class_name = '';
    export let width = 'w-40'; // 드롭다운 너비

    // Events
    export let onInput = () => {};
    export let onChange = () => {};
    export let onSearch = () => {}; // 사용하지 않음 (호환성 유지)

    // 카테고리 목록
    let categories = [];
    let loading = true;

    // 카테고리 목록 로드 (기초코드에서)
    onMount(async () => {
      try {
        const response = await fetch('/api/code-detail/HERBER_KIND');
        const data = await response.json();
        categories = data
          .filter(item => item.use_yn !== 'N') // 사용중인 것만
          .map(item => ({
            value: item.code,        // 값은 코드
            name: item.code_name     // 화면에는 코드명
          }));
        loading = false;
      } catch (error) {
        console.error('카테고리 목록 로드 실패:', error);
        loading = false;
      }
    });

    $: options = [{ value: '', label: '전체' }, ...categories.map(c => ({ value: c.value, label: c.name }))];
  </script>

<div class="field {class_name}">
  <label class="field-label" for={id}>{label}</label>
  <Select {id} bind:value {options} {placeholder} {required} {disabled} {loading} {onInput} {onChange} width="160px" dataFilter="true" dataName="ITEM_GRP_CD" />
</div>
