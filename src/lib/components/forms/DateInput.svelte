<script>
  import DatePicker from '$lib/ui/DatePicker.svelte';
  
  // Props
  export let id = 'date';
  export let label = '날짜';
  export let value = '';
  export let placeholder = '';
  export let required = false;
  export let disabled = false;
  export let class_name = '';
  export let data_filter = '';
  export let data_name = '';
  export let autoSetToday = false; // 자동으로 오늘 날짜 설정 여부
  export let minDate = ''; // 최소 날짜 제한
  export let maxDate = ''; // 최대 날짜 제한
  
  // Events
  export let onInput = () => {};
  export let onChange = () => {};
  
  // 컴포넌트 마운트 시 기본값 설정
  import { onMount } from 'svelte';
  
  onMount(() => {
    if (!value && autoSetToday) {
      value = new Date().toLocaleDateString('sv-SE');
    }
  });
  
  function handleInput(event) {
    value = event.target.value;
    onInput(event);
  }
  
  function handleChange(event) {
    onChange(event);
  }
</script>

<div class="field {class_name}">
  {#if label}<label class="field-label" for={id}>{label}</label>{/if}
  <DatePicker {id} bind:value {placeholder} {required} {disabled} min={minDate} max={maxDate} dataFilter={data_filter} dataName={data_name} onInput={handleInput} onChange={handleChange} />
</div>
