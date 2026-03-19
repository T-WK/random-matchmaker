# random-matchmaker

React + TypeScript 기반의 단계형 토너먼트 브래킷 사이트입니다.

## 실행

```bash
npm run dev
```

빌드 확인:

```bash
npm run build
```

## UX 구조

1. 생성 시작 페이지
   토너먼트 이름, 대진 규모, 생성 방식을 선택합니다.
2. 대진표 제작 페이지
   참가자를 한 줄 추가 또는 쉼표 기준 일괄 입력으로 넣고, 브래킷 미리보기를 보면서 확정합니다.
3. 토너먼트 진행 페이지
   각 매치의 승자를 클릭해 다음 라운드로 진출시키고, 결승 종료 시 우승자 오버레이를 표시합니다.

## 주요 구현 포인트

- 라우팅
  해시 기반 단계 이동 구조로 `setup -> builder -> play` 흐름을 분리했습니다.
- 상태 관리
  백엔드 없이 전역 provider + reducer로 모든 상태를 프론트 로컬에서 관리합니다.
- 브래킷 렌더링
  참가자 seed 데이터를 기반으로 round/match render model을 계산하고, 빌더와 플레이 화면이 같은 브래킷 캔버스를 재사용합니다.
- BYE 처리
  참가자 수가 부족한 슬롯은 자동으로 `BYE`로 채우고, 진행 화면에서는 자동 진출 처리합니다.
- 뷰포트 탐색
  브래킷 영역은 단순 스크롤이 아니라 transform 기반 pan/zoom 뷰포트로 구현했고, 우측 플로팅 퀵 메뉴에서 확대/축소/초기화/fit 기능을 제공합니다.

## 상태 구조

- `setup`
  토너먼트 이름, 규모, 생성 모드
- `participants`
  실제 참가자 엔트리 목록
- `seedParticipantIds`
  초기 브래킷 슬롯에 배치된 참가자 id 배열
- `play.confirmedSeeds`
  대진 확정 시점의 seed 스냅샷
- `play.selectedWinnerIds`
  각 매치에서 선택한 승자 id

## 브래킷 생성/진행 로직

1. 선택한 bracket size만큼 seed 슬롯을 고정 생성합니다.
2. 참가자를 추가하면 모드에 따라 빈 슬롯에 순차 또는 랜덤 배치합니다.
3. 빈 슬롯은 `BYE` entrant로 정규화해 브래킷 render model을 만듭니다.
4. 각 매치 승자를 계산할 때 `BYE`가 포함된 경우 자동 진출시킵니다.
5. 사용자가 승자를 클릭하면 해당 entrant id를 저장하고, 다음 라운드는 이전 라운드 winner를 기반으로 다시 계산합니다.
6. final match winner가 생기면 champion 상태로 강조합니다.

## 컴포넌트 구조

```text
src/
  components/
  hooks/
  pages/
  state/
  types/
  utils/
```

핵심 재사용 컴포넌트:

- `BracketViewport`
- `BracketCanvas`
- `BracketColumn`
- `MatchCard`
- `PlayerSlot`
- `FloatingQuickMenu`
- `WinnerOverlay`

## 성능 최적화 포인트

- 브래킷 계산은 `useMemo` 기반 derived state로 분리했습니다.
- `BracketCanvas`, `BracketColumn`, `MatchCard`, `PlayerSlot`는 `React.memo`로 감쌌습니다.
- pan/zoom은 브래킷 전체를 다시 그리는 대신 CSS transform으로 처리합니다.
- 승자 전파는 mutation 대신 `selectedWinnerIds`를 기준으로 재계산하는 구조라 상태가 단순하고 확장하기 쉽습니다.

## 확장 방향

- 더블 엘리미네이션 브래킷
- 3/4위전 추가
- 퀵 메뉴 기능 확장
- 로컬 스토리지 저장/불러오기
