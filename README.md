# random-matchmaker

SvelteKit + TypeScript + Konva 기반의 로컬 토너먼트 브래킷 앱입니다.

## 실행

```bash
npm install
npm run dev
```

검증:

```bash
npm run check
npm run build
```

## 구현 범위

- 새 토너먼트 생성
- 저장된 토너먼트 불러오기
- 참가자 textarea 파싱과 섞기
- 랜덤 대진 생성
- BYE 자동 진출
- 승자 클릭으로 다음 라운드 자동 반영
- 선택적 3·4위전
- Konva 기반 브래킷 렌더링
- 줌/패닝/reset/fit to screen
- localStorage 저장/복원
- 우승자 오버레이 연출

## 구조

### 상태와 도메인

- `src/lib/types/tournament.ts`
  토너먼트 저장 모델, 생성 입력, 요약 타입
- `src/lib/types/bracket.ts`
  브래킷 구조, 매치 소스, 해석된 매치 상태, 레이아웃 타입
- `src/lib/utils/generateBracket.ts`
  브래킷 구조 생성과 전체 재계산
- `src/lib/utils/advanceWinner.ts`
  수동 승자 선택 반영
- `src/lib/utils/localStorage.ts`
  localStorage key 설계와 저장/목록 조회

### 렌더링

- `src/lib/utils/layoutBracket.ts`
  좌표 기반 브래킷 레이아웃 계산
- `src/lib/konva/BracketRenderer.ts`
  해석된 브래킷 + 레이아웃을 Konva 씬 노드로 변환
- `src/lib/components/TournamentCanvas.svelte`
  Konva Stage/Layer 생성, 카드/연결선 렌더링, 줌/패닝 이벤트 연결

### 화면

- `src/routes/+page.svelte`
  첫 진입 화면
- `src/routes/tournament/[id]/+page.svelte`
  토너먼트 진행 화면
- `src/lib/components/TournamentCreateForm.svelte`
  2단계 생성 플로우
- `src/lib/components/SavedTournamentList.svelte`
  저장 목록 UI
- `src/lib/components/WinnerOverlay.svelte`
  우승 연출

## 설계 포인트

### 1. 생성 로직과 렌더링 로직 분리

- 저장되는 source state:
  - 참가자 목록
  - seeding
  - 브래킷 구조
  - manual winner map
- 화면에 쓰는 derived state:
  - 각 매치 슬롯의 실제 참가자
  - auto/manual 결과
  - 최종 우승자

승자를 바꾸더라도 전체 브래킷을 source state 기준으로 다시 계산하므로 하위 라운드 정합성이 깨지지 않습니다.

### 2. BYE 처리

직접 입력 슬롯 수가 2의 거듭제곱이 아니면 내부 트리는 다음 2의 거듭제곱으로 확장하고, 비어 있는 seed를 명시적 BYE로 채웁니다.

### 3. 직접 배치 기능 확장 포인트

현재 랜덤 대진은 `seeding` 배열을 순서대로 채워서 시작합니다. 추후 직접 배치는 아래만 추가하면 됩니다.

- UI에서 seed index 별 드래그 앤 드롭 편집
- `manual seeding editor` 상태 추가
- 저장 시 `seeding` 배열만 다른 방식으로 갱신

브래킷 구조 생성과 Konva 렌더링은 그대로 재사용할 수 있습니다.
