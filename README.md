# random-matchmaker

React + TypeScript + Vite 기반의 랜덤 대진표 사이트입니다.

## 주요 기능
- 4강, 8강, 16강, 32강 브래킷 지원
- 랜덤 생성 모드
- 사용자 직접 작성 모드
- 부족한 슬롯 자동 BYE 처리
- 랜덤 대진 순차 공개 애니메이션
- 승자 클릭 시 다음 라운드 자동 진출
- 최종 우승자 강조 오버레이와 confetti 스타일 축하 연출
- 모바일/데스크탑 대응 레이아웃

## 기술 포인트
- 백엔드, DB 없이 프론트 상태만으로 동작
- `useTournament`에서 전체 플로우와 단계 전환 관리
- `useBracketGenerator`에서 대진 생성 로직 분리
- `useTournamentProgress`에서 승자 선택과 자동 진출 파생 계산 분리
- `utils/bracket.ts`에서 브래킷 생성, BYE 처리, 후속 라운드 연결, 승자 전파 규칙 관리
- `memo` 기반 재사용 컴포넌트(`ParticipantInput`, `PlayerSlot`, `MatchCard`, `RoundColumn`)로 불필요한 리렌더링 최소화

## 폴더 구조
```text
src/
  pages/
    TournamentPage.tsx
  components/
    TournamentSetup.tsx
    ParticipantInput.tsx
    Bracket.tsx
    RoundColumn.tsx
    MatchCard.tsx
    PlayerSlot.tsx
    WinnerBanner.tsx
    ActionButtons.tsx
  hooks/
    useTournament.ts
    useBracketGenerator.ts
    useTournamentProgress.ts
  utils/
    bracket.ts
    shuffle.ts
    tournamentHelpers.ts
  types/
    tournament.ts
```

## 실행
```bash
npm install
npm run dev
```

## 빌드
```bash
npm run build
```

## 동작 요약
1. 초기 화면에서 대진 규모와 생성 방식을 선택합니다.
2. 랜덤 모드는 참가자를 입력하고 즉시 브래킷을 생성합니다.
3. 사용자 생성 모드는 빈 브래킷을 만든 뒤 1라운드 슬롯에 직접 이름을 입력합니다.
4. 브래킷 확정 후 각 경기의 승자를 클릭하면 다음 라운드 슬롯에 자동 반영됩니다.
5. 결승 승자가 정해지면 우승자 오버레이가 표시됩니다.
