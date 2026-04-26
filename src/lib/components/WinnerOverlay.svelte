<script lang="ts">
  import { createEventDispatcher, onDestroy, onMount } from 'svelte';

  export let tournamentName: string;
  export let winnerName: string;

  const dispatch = createEventDispatcher<{ close: void }>();

  let readyToClose = false;
  let promptTimer: number | null = null;
  let removeListeners = () => {};

  function closeOverlay(): void {
    if (readyToClose) {
      dispatch('close');
    }
  }

  function bindCloseListeners(): void {
    const handler = () => closeOverlay();

    window.addEventListener('pointerdown', handler);
    window.addEventListener('keydown', handler);

    removeListeners = () => {
      window.removeEventListener('pointerdown', handler);
      window.removeEventListener('keydown', handler);
    };
  }

  onMount(() => {
    promptTimer = window.setTimeout(() => {
      readyToClose = true;
      bindCloseListeners();
    }, 3000);
  });

  onDestroy(() => {
    if (promptTimer) {
      window.clearTimeout(promptTimer);
    }

    removeListeners();
  });
</script>

<div class="overlay">
    <div class="confetti" aria-hidden="true">
    {#each Array.from({ length: 12 }) as _, index}
      <span style={`--delay:${index * 120}ms; --x:${(index - 6) * 14}px;`}></span>
    {/each}
  </div>

  <div class="panel content">
    <p class="eyebrow">{tournamentName}의 승자는</p>
    <div class="ellipsis">...</div>
    <h2>{winnerName}</h2>

    {#if readyToClose}
      <p class="prompt">아무 버튼이나 클릭하여 대진표로 돌아가기</p>
    {/if}
  </div>
</div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    background:
      radial-gradient(circle at center, rgba(var(--color-winner-accent-rgb), 0.13), transparent 32%),
      rgba(var(--color-winner-overlay-bg-rgb), 0.86);
    backdrop-filter: blur(12px);
    z-index: 20;
  }

  .content {
    position: relative;
    width: min(calc(100vw - 32px), 640px);
    padding: 48px 28px;
    text-align: center;
    overflow: hidden;
  }

  .eyebrow,
  .prompt {
    margin: 0;
    color: var(--text-soft);
  }

  .ellipsis {
    margin: 22px 0 18px;
    color: var(--text-muted);
    font-size: 1.4rem;
  }

  h2 {
    margin: 0;
    font-size: clamp(2.8rem, 8vw, 5.4rem);
    letter-spacing: -0.05em;
    color: var(--color-text-on-accent);
    text-shadow: 0 0 28px rgba(var(--color-winner-accent-rgb), 0.18);
  }

  .prompt {
    margin-top: 28px;
    animation: fade-up 280ms ease;
  }

  .confetti {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .confetti span {
    position: absolute;
    top: 20%;
    left: 50%;
    width: 8px;
    height: 18px;
    border-radius: 999px;
    opacity: 0.75;
    background: rgba(var(--color-text-on-accent-rgb), 0.7);
    transform: translateX(var(--x));
    animation: drop 1600ms ease-in infinite;
    animation-delay: var(--delay);
  }

  .confetti span:nth-child(3n) {
    background: rgba(var(--color-winner-accent-rgb), 0.68);
  }

  .confetti span:nth-child(4n) {
    background: rgba(var(--color-primary-button-rgb), 0.68);
  }

  @keyframes drop {
    0% {
      transform: translate(var(--x), -12px) rotate(0deg);
      opacity: 0;
    }

    20% {
      opacity: 0.7;
    }

    100% {
      transform: translate(calc(var(--x) * 1.6), 280px) rotate(220deg);
      opacity: 0;
    }
  }

  @keyframes fade-up {
    from {
      opacity: 0;
      transform: translateY(8px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
