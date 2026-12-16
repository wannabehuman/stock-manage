<script>
  import DatePicker from '$lib/ui/DatePicker.svelte';

  // Props
  export let id = 'month';
  export let label = '년월';
  export let value = '';
  export let placeholder = 'YYYY-MM';
  export let required = false;
  export let disabled = false;
  export let class_name = '';

  // Events
  export let onInput = () => {};
  export let onChange = () => {};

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
  <DatePicker mode="month" {id} bind:value {placeholder} {required} {disabled} dataFilter="true" dataName="INBOUND_MONTH" onInput={handleInput} onChange={handleChange} />
</div>
