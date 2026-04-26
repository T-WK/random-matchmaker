<script lang="ts">
  import { onDestroy, onMount } from 'svelte';

  import { THEME_PRESETS } from '$lib/theme/presets';
  import { themeStore } from '$lib/theme/themeStore';
  import type { ThemePreset } from '$lib/theme/types';

  export let compact = false;

  let open = false;
  let root: HTMLDivElement;

  $: currentTheme = $themeStore;

  function swatchStyle(theme: ThemePreset): string {
    return [
      `--swatch-a:${theme.colors.pageBackground}`,
      `--swatch-b:${theme.colors.surfaceBackground}`,
      `--swatch-c:${theme.colors.primaryButton}`
    ].join(';');
  }

  function selectTheme(id: string): void {
    themeStore.setTheme(id);
    open = false;
  }

  function closeFromOutside(event: PointerEvent): void {
    if (root && !root.contains(event.target as Node)) {
      open = false;
    }
  }

  onMount(() => {
    window.addEventListener('pointerdown', closeFromOutside);
  });

  onDestroy(() => {
    window.removeEventListener('pointerdown', closeFromOutside);
  });
</script>

<div bind:this={root} class="theme-selector" class:compact>
  <button
    type="button"
    class="theme-trigger"
    aria-haspopup="listbox"
    aria-expanded={open}
    on:click={() => (open = !open)}
  >
    <span class="swatch" style={swatchStyle(currentTheme)} aria-hidden="true"></span>
    <span class="label">테마</span>
    <strong>{currentTheme.name}</strong>
  </button>

  {#if open}
    <div class="theme-menu panel" role="listbox" aria-label="테마 선택">
      {#each THEME_PRESETS as preset}
        <button
          type="button"
          class:selected={preset.id === currentTheme.id}
          role="option"
          aria-selected={preset.id === currentTheme.id}
          on:click={() => selectTheme(preset.id)}
        >
          <span class="swatch" style={swatchStyle(preset)} aria-hidden="true"></span>
          <span>{preset.name}</span>
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .theme-selector {
    position: relative;
    z-index: 8;
    width: fit-content;
  }

  .theme-trigger {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    min-height: 42px;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: rgba(var(--color-surface-bg-rgb), 0.78);
    color: var(--text-soft);
    padding: 9px 12px;
    box-shadow: 0 10px 28px rgba(var(--color-page-bg-rgb), 0.18);
    transition:
      border-color 160ms ease,
      background-color 160ms ease,
      color 160ms ease;
  }

  .theme-trigger:hover {
    border-color: var(--line-strong);
    background: rgba(var(--color-secondary-button-rgb), 0.82);
    color: var(--text);
  }

  .theme-trigger strong {
    color: var(--text);
    font-size: 0.9rem;
    font-weight: 600;
  }

  .label {
    font-size: 0.86rem;
  }

  .swatch {
    flex: 0 0 auto;
    width: 26px;
    height: 18px;
    border-radius: 999px;
    border: 1px solid rgba(var(--color-text-primary-rgb), 0.16);
    background: linear-gradient(90deg, var(--swatch-a) 0 34%, var(--swatch-b) 34% 67%, var(--swatch-c) 67%);
  }

  .theme-menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    display: grid;
    gap: 4px;
    width: 220px;
    padding: 8px;
  }

  .theme-menu button {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    border: 1px solid transparent;
    border-radius: 12px;
    background: transparent;
    color: var(--text-soft);
    padding: 10px;
    text-align: left;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      color 160ms ease;
  }

  .theme-menu button:hover,
  .theme-menu button.selected {
    border-color: var(--line);
    background: rgba(var(--color-secondary-button-rgb), 0.72);
    color: var(--text);
  }

  .compact .theme-trigger {
    min-height: 38px;
    padding: 8px 10px;
  }

  .compact .label {
    display: none;
  }

  @media (max-width: 720px) {
    .theme-selector {
      width: 100%;
    }

    .theme-trigger {
      width: 100%;
      justify-content: flex-start;
    }

    .theme-menu {
      left: 0;
      right: auto;
      width: min(100%, 260px);
    }
  }
</style>
