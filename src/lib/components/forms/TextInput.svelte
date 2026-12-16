<script>
  
  // Props
  export let id = '';
  export let label = '';
  export let value = '';
  export let placeholder = '';
  export let type = 'text'; // text, number, email, etc.
  export let required = false;
  export let disabled = false;
  export let class_name = '';
  export let data_filter = '';
  export let data_name = '';
  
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
  {#if label}<label class="field-label" for={id}>{label}</label>{/if}
  <input class="input" {id} {type} {value} {placeholder} {required} {disabled} data-filter={data_filter} data-name={data_name} on:input={handleInput} on:change={handleChange} />
</div>
