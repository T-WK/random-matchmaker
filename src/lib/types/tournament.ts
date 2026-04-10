import type {
  BracketMatchView,
  BracketStructure,
  LayoutViewState,
  ResolvedBracket
} from '$lib/types/bracket';

export type TournamentProgressStatus = 'active' | 'completed';
export type TournamentSourceMode = 'preset' | 'custom';

export interface Participant {
  id: string;
  name: string;
}

export interface TournamentSettings {
  mode: TournamentSourceMode;
  requestedSlots: number;
  bracketSize: number;
  presetLabel?: '4강' | '8강' | '16강' | '32강';
  includeThirdPlace: boolean;
}

export interface SeedSlot {
  seedIndex: number;
  participantId: string | null;
  isStructuralBye: boolean;
}

export interface TournamentViewState extends LayoutViewState {}

export interface TournamentRecord {
  version: 1;
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  status: TournamentProgressStatus;
  participants: Participant[];
  participantText: string;
  settings: TournamentSettings;
  seeding: SeedSlot[];
  structure: BracketStructure;
  manualWinners: Record<string, string>;
  bracket: ResolvedBracket;
  winnerParticipantId: string | null;
  viewState: TournamentViewState | null;
}

export interface TournamentSummary {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  participantCount: number;
  status: TournamentProgressStatus;
  includeThirdPlace: boolean;
}

export interface CreateTournamentInput {
  name: string;
  participantText: string;
  participants: string[];
  settings: {
    mode: TournamentSourceMode;
    requestedSlots: number;
    includeThirdPlace: boolean;
    presetLabel?: TournamentSettings['presetLabel'];
  };
}

export interface WinnerSelectionChange {
  tournament: TournamentRecord;
  previousStatus: TournamentProgressStatus;
  changedMatch: BracketMatchView | null;
  winnerChanged: boolean;
  finishedNow: boolean;
}
