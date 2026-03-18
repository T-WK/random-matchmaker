export type TournamentSize = 4 | 8 | 16 | 32;
export type GenerationMode = "random" | "manual";
export type TournamentPhase =
  | "setup"
  | "randomReveal"
  | "randomPreview"
  | "manualEdit"
  | "live"
  | "completed";
export type EntrantKind = "participant" | "bye" | "empty";
export type MatchResolution = "manual" | "auto" | null;
export type SlotIndex = 0 | 1;

export interface Entrant {
  id: string;
  name: string;
  kind: EntrantKind;
}

export interface MatchSlot {
  id: string;
  entrant: Entrant | null;
  sourceMatchId: string | null;
}

export interface Match {
  id: string;
  label: string;
  roundIndex: number;
  matchIndex: number;
  nextMatchId: string | null;
  nextSlotIndex: SlotIndex | null;
  slots: [MatchSlot, MatchSlot];
  winnerId: string | null;
  resolved: boolean;
  resolution: MatchResolution;
}

export interface Round {
  id: string;
  roundIndex: number;
  label: string;
  matches: Match[];
}

export type WinnerSelections = Record<string, string>;

export interface TournamentProgress {
  rounds: Round[];
  champion: Entrant | null;
}

export interface MatchInteraction {
  matchId: string;
  entrantId: string;
  timestamp: number;
}
