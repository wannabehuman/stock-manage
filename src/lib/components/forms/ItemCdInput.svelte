<script>
  import { Search } from '@lucide/svelte';

  // Props
  export let id = 'itemCode';
  export let label = '품목코드';
  export let value = '';
  export let placeholder = '품목코드 입력';
  export let required = false;
  export let disabled = false;
  export let class_name = '';
  export let maxlength = 20; // 품목코드 최대 길이
  export let width = 'w-40'; // 품목코드 입력 너비
  export let showSearchButton = true; // 돋보기 버튼 표시 여부

  // Events
  export let onInput = () => {};
  export let onChange = () => {};
  export let onSearch = () => {}; // 품목 검색 팝업 등

  function handleInput(event) {
    // 대문자 변환 및 특수문자 제거
    let inputValue = event.target.value.toUpperCase().replace(/[^A-Z0-9-_]/g, '');
    value = inputValue;
    onInput(event);
  }

  function handleChange(event) {
    onChange(event);
  }

  function handleKeydown(event) {
    // F4 키로 검색 팝업 열기 (Enter는 SearchForm의 조회 기능 사용)
    if (event.key === 'F4') {
      event.preventDefault();
      onSearch();
    }
  }
</script>

<div class="field {class_name}">
  <label class="field-label" for={id}>{label}</label>
  <div class="input-group" style="width:160px">
    <input class="input" {id} type="text" {value} {placeholder} {required} {disabled} {maxlength} data-filter="true" data-name="ITEM_CD" on:input={handleInput} on:change={handleChange} on:keydown={handleKeydown} />
    {#if showSearchButton}<button type="button" class="btn btn-outline" title="품목 검색 (F4)" on:click={onSearch} {disabled}><Search size={14} /></button>{/if}
  </div>
</div>
