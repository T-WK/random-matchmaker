import type { BracketKind, MatchClassification } from '$lib/types/bracket';

export type SlotTone = 'winner' | 'loser' | 'bye' | 'empty' | 'normal';

export interface SceneSlotNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  tone: SlotTone;
  clickable: boolean;
  participantId: string | null;
  matchId: string;
  note?: string;
}

export interface SceneMatchCardNode {
  id: string;
  bracket: BracketKind;
  classification: MatchClassification;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  subtitle?: string;
  completed: boolean;
  hidden: boolean;
  slots: [SceneSlotNode, SceneSlotNode];
}
