<script lang="ts">
  export let onZoomIn: () => void;
  export let onZoomOut: () => void;
  export let onReset: () => void;
  export let onFit: () => void;

  let collapsed = false;
</script>

<aside class:collapsed class="quick-menu panel">
  <button
    type="button"
    class="collapse ghost-button"
    on:click={() => (collapsed = !collapsed)}
  >
    {collapsed ? '열기' : '접기'}
  </button>

  {#if !collapsed}
    <div class="actions">
      <button type="button" class="secondary-button" on:click={onZoomIn}>확대</button>
      <button type="button" class="secondary-button" on:click={onZoomOut}>축소</button>
      <button type="button" class="secondary-button" on:click={onReset}>reset</button>
      <button type="button" class="secondary-button" on:click={onFit}>fit to screen</button>
    </div>
  {/if}
</aside>

<style>
  .quick-menu {
    position: absolute;
    right: 20px;
    top: 20px;
    display: grid;
    gap: 10px;
    padding: 14px;
    width: 180px;
    z-index: 3;
  }

  .quick-menu.collapsed {
    width: auto;
  }

  .actions {
    display: grid;
    gap: 8px;
  }

  .collapse {
    width: 100%;
  }

  .actions button {
    width: 100%;
  }
</style>
