<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  import type { CreateTournamentInput, TournamentSettings } from '$lib/types/tournament';
  import { parseParticipants } from '$lib/utils/parseParticipants';
  import { shuffleParticipants } from '$lib/utils/shuffleParticipants';
  import { supportsThirdPlace } from '$lib/utils/thirdPlace';

  const presetOptions = [
    { label: '4강', value: 4 },
    { label: '8강', value: 8 },
    { label: '16강', value: 16 },
    { label: '32강', value: 32 }
  ] as const;

  const dispatch = createEventDispatcher<{
    create: CreateTournamentInput;
  }>();

  let step = 1;
  let name = '';
  let mode: TournamentSettings['mode'] = 'preset';
  let presetValue = 8;
  let customSlots = 8;
  let includeThirdPlace = false;
  let participantText = '';
  let error = '';

  $: participants = parseParticipants(participantText);
  $: requestedSlots = Math.max(2, mode === 'preset' ? presetValue : customSlots);
  $: thirdPlaceSupported = supportsThirdPlace(participants.length);
  $: if (!thirdPlaceSupported) {
    includeThirdPlace = false;
  }

  function goNext(): void {
    if (!name.trim()) {
      error = '토너먼트 이름을 입력해 주세요.';
      return;
    }

    error = '';
    step = 2;
  }

  function shuffleTextarea(): void {
    const parsed = parseParticipants(participantText);
    participantText = shuffleParticipants(parsed).join(', ');
  }

  function submit(): void {
    if (participants.length < 2) {
      error = '참가자는 최소 2명 이상 필요합니다.';
      return;
    }

    if (participants.length > requestedSlots) {
      error = `참가자 수가 슬롯 수(${requestedSlots})를 초과했습니다.`;
      return;
    }

    error = '';

    const presetLabel =
      mode === 'preset'
        ? presetOptions.find((option) => option.value === presetValue)?.label
        : undefined;

    dispatch('create', {
      name: name.trim(),
      participantText,
      participants,
      settings: {
        mode,
        requestedSlots,
        includeThirdPlace,
        presetLabel
      }
    });
  }
</script>

<div class="form-shell panel">
  {#if step === 1}
    <div class="step">
      <div class="step-header">
        <span class="pill">1단계</span>
        <h2 class="section-title">토너먼트 이름</h2>
        <p class="muted">저장 목록과 우승 연출에 표시될 이름입니다.</p>
      </div>

      <label class="field">
        <span>이름</span>
        <input bind:value={name} maxlength="60" placeholder="예: 사내 봄맞이 토너먼트" />
      </label>

      <div class="footer">
        <button type="button" class="primary-button" on:click={goNext}>다음</button>
      </div>
    </div>
  {:else}
    <div class="step">
      <div class="step-header">
        <span class="pill">2단계</span>
        <h2 class="section-title">대진 설정과 참가자 입력</h2>
        <p class="muted">섞기 결과는 textarea에 즉시 반영됩니다.</p>
      </div>

      <section class="section-block">
        <h3>슬롯 설정</h3>
        <div class="mode-row">
          <button
            type="button"
            class:active={mode === 'preset'}
            class="mode-button"
            on:click={() => (mode = 'preset')}
          >
            프리셋
          </button>
          <button
            type="button"
            class:active={mode === 'custom'}
            class="mode-button"
            on:click={() => (mode = 'custom')}
          >
            직접 입력
          </button>
        </div>

        {#if mode === 'preset'}
          <div class="preset-grid">
            {#each presetOptions as option}
              <button
                type="button"
                class:selected={presetValue === option.value}
                class="preset-button"
                on:click={() => (presetValue = option.value)}
              >
                {option.label}
              </button>
            {/each}
          </div>
        {:else}
          <label class="field">
            <span>직접 입력한 슬롯 수</span>
            <input type="number" min="2" bind:value={customSlots} />
          </label>
        {/if}
      </section>

      <section class="section-block">
        <div class="toggle-row">
          <div>
            <h3>3·4위전</h3>
            <p class="muted">
              {thirdPlaceSupported
                ? '준결승 패자끼리 3·4위전을 추가합니다.'
                : '참가자가 4명 미만이면 3·4위전을 만들 수 없습니다.'}
            </p>
          </div>
          <label class="toggle">
            <input type="checkbox" bind:checked={includeThirdPlace} disabled={!thirdPlaceSupported} />
            <span></span>
          </label>
        </div>
      </section>

      <section class="section-block">
        <div class="participants-header">
          <div>
            <h3>참가자</h3>
            <p class="muted">쉼표 기준으로 입력합니다. 연속 쉼표와 공백은 자동 정리됩니다.</p>
          </div>
          <button type="button" class="secondary-button" on:click={shuffleTextarea}>섞기</button>
        </div>

        <textarea
          bind:value={participantText}
          placeholder="홍길동, 김철수, 이영희, 박민수"
        ></textarea>

        <div class="summary">
          <span>입력된 참가자 {participants.length}명</span>
          <span>허용 슬롯 {requestedSlots}개</span>
          <span>대진 기준 {Math.max(2, participants.length)}명</span>
          <span>{participants.length > requestedSlots ? '슬롯이 부족합니다' : '생성 가능'}</span>
        </div>
      </section>

      <div class="footer">
        <button type="button" class="ghost-button" on:click={() => (step = 1)}>이전</button>
        <button type="button" class="primary-button" on:click={submit}>대진표 생성</button>
      </div>
    </div>
  {/if}

  {#if error}
    <p class="error">{error}</p>
  {/if}
</div>

<style>
  .form-shell {
    padding: 28px;
  }

  .step {
    display: grid;
    gap: 22px;
  }

  .step-header {
    display: grid;
    gap: 8px;
  }

  .step-header p {
    margin: 0;
  }

  .field {
    display: grid;
    gap: 10px;
  }

  .field span {
    color: var(--text-soft);
    font-size: 0.95rem;
  }

  .section-block {
    display: grid;
    gap: 14px;
    padding: 18px;
    border-radius: 18px;
    border: 1px solid var(--line);
    background: rgba(var(--color-secondary-button-rgb), 0.22);
  }

  .section-block h3 {
    margin: 0;
    font-size: 1rem;
  }

  .mode-row {
    display: inline-grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    background: rgba(var(--color-page-bg-rgb), 0.22);
    border-radius: 14px;
    padding: 6px;
  }

  .mode-button,
  .preset-button {
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-soft);
    border-radius: 10px;
    padding: 12px 14px;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      color 160ms ease;
  }

  .mode-button.active,
  .preset-button.selected {
    background: rgba(var(--color-secondary-button-rgb), 0.82);
    border-color: var(--line-strong);
    color: var(--text);
  }

  .preset-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
  }

  .toggle-row,
  .participants-header,
  .footer,
  .summary {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: center;
    flex-wrap: wrap;
  }

  .toggle {
    position: relative;
    display: inline-flex;
    width: 54px;
    height: 32px;
  }

  .toggle input {
    position: absolute;
    inset: 0;
    opacity: 0;
  }

  .toggle span {
    width: 100%;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: rgba(var(--color-secondary-button-rgb), 0.6);
    transition: background-color 160ms ease;
  }

  .toggle span::after {
    content: '';
    position: absolute;
    top: 4px;
    left: 4px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--color-text-on-accent);
    transition: transform 160ms ease;
  }

  .toggle input:checked + span {
    background: rgba(var(--color-primary-button-rgb), 0.42);
  }

  .toggle input:checked + span::after {
    transform: translateX(22px);
  }

  .summary {
    color: var(--text-muted);
    font-size: 0.92rem;
  }

  .footer {
    justify-content: flex-end;
  }

  .error {
    margin: 18px 0 0;
    color: var(--danger);
  }

  @media (max-width: 720px) {
    .preset-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .form-shell {
      padding: 22px;
    }
  }
</style>
