export type BracketSize = 4 | 8 | 16 | 32;

export type TournamentMode = "random" | "manual";

export type AppRoute = "setup" | "builder" | "play";

export const BRACKET_SIZE_OPTIONS: BracketSize[] = [4, 8, 16, 32];

export interface TournamentSetup {
  title: string;
  size: BracketSize;
  mode: TournamentMode;
}

export interface ParticipantEntry {
  id: string;
  name: string;
}

export interface SeedSlotView {
  seedIndex: number;
  participantId: string | null;
  name: string;
  isEmpty: boolean;
  isBye: boolean;
}

export interface ListedParticipant extends ParticipantEntry {
  seedIndex: number;
}

export interface BracketEntrant {
  id: string;
  name: string;
  isBye: boolean;
  participantId: string | null;
}

export interface ConfirmedSeed {
  seedIndex: number;
  entrant: BracketEntrant;
}

export interface TournamentPlayState {
  confirmedSeeds: ConfirmedSeed[];
  selectedWinnerIds: Record<string, string>;
}

export interface TournamentState {
  setup: TournamentSetup | null;
  participants: ParticipantEntry[];
  seedParticipantIds: Array<string | null>;
  play: TournamentPlayState | null;
}

export interface SlotViewModel {
  id: string;
  label: string;
  entrantId: string | null;
  participantId: string | null;
  seedIndex?: number;
  isBye: boolean;
  isEmpty: boolean;
  isWinner: boolean;
  isSelected: boolean;
  isPending: boolean;
  autoAdvanced: boolean;
}

export interface MatchViewModel {
  id: string;
  roundIndex: number;
  matchIndex: number;
  title: string;
  topSlot: SlotViewModel;
  bottomSlot: SlotViewModel;
  winner: BracketEntrant | null;
  winnerId: string | null;
  winnerSlotIndex: 0 | 1 | null;
  canSelectWinner: boolean;
  isAutoResolved: boolean;
  isComplete: boolean;
}

export interface PositionedMatchViewModel extends MatchViewModel {
  x: number;
  y: number;
  centerY: number;
}

export interface PositionedRoundViewModel {
  id: string;
  title: string;
  x: number;
  matches: PositionedMatchViewModel[];
}

export interface BracketConnection {
  id: string;
  fromMatchId: string;
  toMatchId: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  targetSlot: "top" | "bottom";
}

export interface BracketRenderModel {
  rounds: PositionedRoundViewModel[];
  connections: BracketConnection[];
  width: number;
  height: number;
  champion: BracketEntrant | null;
  totalRounds: number;
}

export interface ViewportTransform {
  x: number;
  y: number;
  scale: number;
}
