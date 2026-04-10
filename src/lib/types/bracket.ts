export type BracketKind = 'main' | 'third-place';
export type MatchClassification = 'standard' | 'semifinal' | 'final' | 'third-place';
export type MatchSource =
  | { type: 'seed'; seedIndex: number }
  | { type: 'winner'; matchId: string }
  | { type: 'loser'; matchId: string };

export interface BracketStructureMatch {
  id: string;
  bracket: BracketKind;
  roundIndex: number;
  order: number;
  label: string;
  classification: MatchClassification;
  sources: [MatchSource, MatchSource];
  next?: {
    matchId: string;
    slotIndex: 0 | 1;
  };
}

export interface BracketStructureRound {
  id: string;
  bracket: BracketKind;
  roundIndex: number;
  title: string;
  matchIds: string[];
}

export interface BracketStructure {
  size: number;
  requestedSlots: number;
  rounds: BracketStructureRound[];
  matches: Record<string, BracketStructureMatch>;
  finalMatchId: string;
  semifinalMatchIds: string[];
  thirdPlaceMatchId?: string;
}

export type SlotVisualState = 'empty' | 'participant' | 'bye';
export type MatchResolutionState = 'empty' | 'ready' | 'completed';
export type MatchResultSource = 'manual' | 'auto' | null;

export interface BracketSlotView {
  index: 0 | 1;
  source: MatchSource;
  participantId: string | null;
  label: string;
  isBye: boolean;
  state: SlotVisualState;
}

export interface BracketMatchView {
  id: string;
  bracket: BracketKind;
  roundIndex: number;
  order: number;
  label: string;
  classification: MatchClassification;
  slots: [BracketSlotView, BracketSlotView];
  winnerParticipantId: string | null;
  loserParticipantId: string | null;
  winnerSlotIndex: 0 | 1 | null;
  status: MatchResolutionState;
  resultSource: MatchResultSource;
  next?: {
    matchId: string;
    slotIndex: 0 | 1;
  };
}

export interface ResolvedBracket {
  rounds: BracketStructureRound[];
  matches: Record<string, BracketMatchView>;
  finalMatchId: string;
  semifinalMatchIds: string[];
  thirdPlaceMatchId?: string;
}

export interface LayoutViewState {
  x: number;
  y: number;
  scale: number;
}

export interface LayoutBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutSlotRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutMatchCard {
  id: string;
  roundIndex: number;
  bracket: BracketKind;
  x: number;
  y: number;
  width: number;
  height: number;
  slotRects: [LayoutSlotRect, LayoutSlotRect];
  centerX: number;
  centerY: number;
}

export interface LayoutRoundLabel {
  id: string;
  text: string;
  x: number;
  y: number;
}

export interface LayoutConnector {
  id: string;
  fromMatchId: string;
  toMatchId: string;
  fromBracket: BracketKind;
  toBracket: BracketKind;
  points: number[];
  dashed?: boolean;
  allowHiddenSource?: boolean;
}

export interface BracketLayout {
  width: number;
  height: number;
  bounds: LayoutBounds;
  cards: Record<string, LayoutMatchCard>;
  connectors: LayoutConnector[];
  roundLabels: LayoutRoundLabel[];
}
