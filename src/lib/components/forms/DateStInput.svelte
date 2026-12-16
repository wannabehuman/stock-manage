<script>
  import DatePicker from '$lib/ui/DatePicker.svelte';
  
  // Props
  export let id = 'startDate';
  export let label = '시작일';
  export let value = '';
  export let required = false;
  export let disabled = false;
  export let class_name = '';
  export let autoSetToday = false; // 자동으로 오늘 날짜 설정 여부
  export let autoSetMonthStart = true; // 자동으로 이번달 1일 설정 여부
  export let width = 'w-48'; // 날짜 입력 최대 길이
  
  // Events
  export let onInput = () => {};
  export let onChange = () => {};
  
  // 컴포넌트 마운트 시 기본값 설정
  import { onMount } from 'svelte';
  
  onMount(() => {
    if (!value) {
      if (autoSetToday) {
        value = new Date().toLocaleDateString('sv-SE');
      } else if (autoSetMonthStart) {
        const today = new Date();
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        value = monthStart.toLocaleDateString('sv-SE');
      }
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
  <label class="field-label" for={id}>{label}</label>
  <DatePicker {id} bind:value {required} {disabled} dataFilter="true" dataName="ST_DT" onInput={handleInput} onChange={handleChange} />
</div>
