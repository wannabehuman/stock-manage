<script>
  import DatePicker from '$lib/ui/DatePicker.svelte';
  
  // Props
  export let id = 'endDate';
  export let label = '종료일';
  export let value = '';
  export let required = false;
  export let disabled = false;
  export let class_name = '';
  export let width = 'w-48'; // w-32, w-48, w-full 등
  export let autoSetToday = true; // 자동으로 오늘 날짜 설정 여부
  export let autoSetMonthEnd = false; // 자동으로 이번달 마지막일 설정 여부
  
  // Events
  export let onInput = () => {};
  export let onChange = () => {};
  
  // 컴포넌트 마운트 시 기본값 설정
  import { onMount } from 'svelte';
  
  onMount(() => {
    if (!value) {
      if (autoSetToday) {
        value = new Date().toLocaleDateString('sv-SE');
      } else if (autoSetMonthEnd) {
        const today = new Date();
        const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        value = monthEnd.toLocaleDateString('sv-SE');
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
  <DatePicker {id} bind:value {required} {disabled} dataFilter="true" dataName="ED_DT" onInput={handleInput} onChange={handleChange} />
</div>
