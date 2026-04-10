import { nanoid } from 'nanoid';

import type {
  BracketMatchView,
  BracketSlotView,
  BracketStructure,
  BracketStructureMatch,
  BracketStructureRound,
  MatchClassification,
  MatchSource,
  ResolvedBracket
} from '$lib/types/bracket';
import type {
  CreateTournamentInput,
  Participant,
  SeedSlot,
  TournamentProgressStatus,
  TournamentRecord
} from '$lib/types/tournament';
import { supportsThirdPlace } from '$lib/utils/thirdPlace';

export function nextPowerOfTwo(value: number): number {
  let size = 2;

  while (size < value) {
    size *= 2;
  }

  return size;
}

function createParticipant(name: string): Participant {
  return {
    id: `participant-${nanoid(10)}`,
    name
  };
}

function createRoundTitle(size: number): string {
  if (size <= 2) {
    return '결승';
  }

  return `${size}강`;
}

function createMatchLabel(size: number, order: number, classification: MatchClassification): string {
  if (classification === 'final') {
    return '결승전';
  }

  if (classification === 'third-place') {
    return '3·4위전';
  }

  if (classification === 'semifinal') {
    return `준결승 ${order + 1}`;
  }

  return `${createRoundTitle(size)} ${order + 1}경기`;
}

function createStructure(size: number, requestedSlots: number, includeThirdPlace: boolean): BracketStructure {
  const roundCount = Math.log2(size);
  const rounds: BracketStructureRound[] = [];
  const matches: Record<string, BracketStructureMatch> = {};
  let previousRoundIds: string[] = [];

  for (let roundIndex = 0; roundIndex < roundCount; roundIndex += 1) {
    const matchCount = size / Math.pow(2, roundIndex + 1);
    const roundSize = size / Math.pow(2, roundIndex);
    const matchIds: string[] = [];

    for (let order = 0; order < matchCount; order += 1) {
      const id = `main-r${roundIndex}-m${order}`;
      const classification: MatchClassification =
        roundIndex === roundCount - 1
          ? 'final'
          : roundIndex === roundCount - 2
            ? 'semifinal'
            : 'standard';

      const sources: [MatchSource, MatchSource] =
        roundIndex === 0
          ? [
              { type: 'seed', seedIndex: order * 2 },
              { type: 'seed', seedIndex: order * 2 + 1 }
            ]
          : [
              { type: 'winner', matchId: previousRoundIds[order * 2] },
              { type: 'winner', matchId: previousRoundIds[order * 2 + 1] }
            ];

      matches[id] = {
        id,
        bracket: 'main',
        roundIndex,
        order,
        label: createMatchLabel(roundSize, order, classification),
        classification,
        sources
      };

      matchIds.push(id);
    }

    rounds.push({
      id: `round-main-${roundIndex}`,
      bracket: 'main',
      roundIndex,
      title: createRoundTitle(roundSize),
      matchIds
    });

    previousRoundIds = matchIds;
  }

  for (let roundIndex = 0; roundIndex < roundCount - 1; roundIndex += 1) {
    const round = rounds[roundIndex].matchIds;
    const nextRound = rounds[roundIndex + 1].matchIds;

    round.forEach((matchId, order) => {
      matches[matchId].next = {
        matchId: nextRound[Math.floor(order / 2)],
        slotIndex: order % 2 === 0 ? 0 : 1
      };
    });
  }

  const semifinalMatchIds = roundCount >= 2 ? [...rounds[roundCount - 2].matchIds] : [];
  const thirdPlaceEnabled = includeThirdPlace && supportsThirdPlace(size) && semifinalMatchIds.length === 2;
  let thirdPlaceMatchId: string | undefined;

  if (thirdPlaceEnabled) {
    thirdPlaceMatchId = 'third-place-match';
    matches[thirdPlaceMatchId] = {
      id: thirdPlaceMatchId,
      bracket: 'third-place',
      roundIndex: 0,
      order: 0,
      label: '3·4위전',
      classification: 'third-place',
      sources: [
        { type: 'loser', matchId: semifinalMatchIds[0] },
        { type: 'loser', matchId: semifinalMatchIds[1] }
      ]
    };

    rounds.push({
      id: 'round-third-place',
      bracket: 'third-place',
      roundIndex: 0,
      title: '3·4위전',
      matchIds: [thirdPlaceMatchId]
    });
  }

  return {
    size,
    requestedSlots,
    rounds,
    matches,
    finalMatchId: rounds[roundCount - 1].matchIds[0],
    semifinalMatchIds,
    thirdPlaceMatchId
  };
}

function createSeeding(participants: Participant[], requestedSlots: number, bracketSize: number): SeedSlot[] {
  return Array.from({ length: bracketSize }, (_, seedIndex) => {
    const participant = seedIndex < requestedSlots ? participants[seedIndex] ?? null : null;

    return {
      seedIndex,
      participantId: participant?.id ?? null,
      isStructuralBye: seedIndex >= requestedSlots
    };
  });
}

function getParticipantName(participantsById: Map<string, Participant>, participantId: string | null): string {
  if (!participantId) {
    return 'BYE';
  }

  return participantsById.get(participantId)?.name ?? '알 수 없음';
}

function resolveSource(
  source: MatchSource,
  resolvedMatches: Record<string, BracketMatchView>,
  seeding: SeedSlot[],
  participantsById: Map<string, Participant>
): BracketSlotView {
  if (source.type === 'seed') {
    const participantId = seeding[source.seedIndex]?.participantId ?? null;

    return {
      index: 0,
      source,
      participantId,
      label: getParticipantName(participantsById, participantId),
      isBye: participantId === null,
      state: participantId === null ? 'bye' : 'participant'
    };
  }

  const parentMatch = resolvedMatches[source.matchId];
  const participantId =
    source.type === 'winner' ? parentMatch.winnerParticipantId : parentMatch.loserParticipantId;

  if (participantId) {
    return {
      index: 0,
      source,
      participantId,
      label: getParticipantName(participantsById, participantId),
      isBye: false,
      state: 'participant'
    };
  }

  if (parentMatch.status === 'completed') {
    return {
      index: 0,
      source,
      participantId: null,
      label: 'BYE',
      isBye: true,
      state: 'bye'
    };
  }

  return {
    index: 0,
    source,
    participantId: null,
    label: '대기',
    isBye: false,
    state: 'empty'
  };
}

interface ResolvedBracketState {
  bracket: ResolvedBracket;
  manualWinners: Record<string, string>;
}

function resolveBracketState(
  structure: BracketStructure,
  participants: Participant[],
  seeding: SeedSlot[],
  requestedManualWinners: Record<string, string>
): ResolvedBracketState {
  const participantsById = new Map(participants.map((participant) => [participant.id, participant]));
  const matches: Record<string, BracketMatchView> = {};
  const validManualWinners: Record<string, string> = {};

  structure.rounds.forEach((round) => {
    round.matchIds.forEach((matchId) => {
      const match = structure.matches[matchId];
      const firstSlot = resolveSource(match.sources[0], matches, seeding, participantsById);
      const secondSlot = resolveSource(match.sources[1], matches, seeding, participantsById);
      const slots: [BracketSlotView, BracketSlotView] = [
        { ...firstSlot, index: 0 },
        { ...secondSlot, index: 1 }
      ];
      const participantSlots = slots.filter((slot) => slot.state === 'participant');
      const hasEmptySource = slots.some((slot) => slot.state === 'empty');
      let status: BracketMatchView['status'] = 'empty';
      let winnerParticipantId: string | null = null;
      let loserParticipantId: string | null = null;
      let winnerSlotIndex: 0 | 1 | null = null;
      let resultSource: BracketMatchView['resultSource'] = null;

      if (!hasEmptySource && participantSlots.length === 0) {
        status = 'completed';
        resultSource = 'auto';
      } else if (!hasEmptySource && participantSlots.length === 1) {
        status = 'completed';
        winnerParticipantId = participantSlots[0].participantId;
        winnerSlotIndex = participantSlots[0].index;
        resultSource = 'auto';
      } else if (participantSlots.length === 2) {
        const selectedWinner = requestedManualWinners[match.id];
        const winnerSlot = slots.find((slot) => slot.participantId === selectedWinner);

        if (winnerSlot?.participantId) {
          status = 'completed';
          winnerParticipantId = winnerSlot.participantId;
          loserParticipantId =
            slots[winnerSlot.index === 0 ? 1 : 0].participantId ?? null;
          winnerSlotIndex = winnerSlot.index;
          resultSource = 'manual';
          validManualWinners[match.id] = winnerSlot.participantId;
        } else {
          status = 'ready';
        }
      }

      matches[match.id] = {
        id: match.id,
        bracket: match.bracket,
        roundIndex: match.roundIndex,
        order: match.order,
        label: match.label,
        classification: match.classification,
        slots,
        winnerParticipantId,
        loserParticipantId,
        winnerSlotIndex,
        status,
        resultSource,
        next: match.next
      };
    });
  });

  return {
    bracket: {
      rounds: structure.rounds,
      matches,
      finalMatchId: structure.finalMatchId,
      semifinalMatchIds: structure.semifinalMatchIds,
      thirdPlaceMatchId: structure.thirdPlaceMatchId
    },
    manualWinners: validManualWinners
  };
}

export function buildTournamentRecord(input: CreateTournamentInput): TournamentRecord {
  const requestedSlots = Math.max(2, input.settings.requestedSlots);
  const bracketSize = nextPowerOfTwo(requestedSlots);
  const participants = input.participants.map(createParticipant);
  const structure = createStructure(
    bracketSize,
    requestedSlots,
    input.settings.includeThirdPlace
  );
  const seeding = createSeeding(participants, requestedSlots, bracketSize);
  const { bracket } = resolveBracketState(structure, participants, seeding, {});
  const finalWinner = bracket.matches[structure.finalMatchId].winnerParticipantId;
  const now = new Date().toISOString();

  return {
    version: 1,
    id: `tournament-${nanoid(12)}`,
    name: input.name.trim(),
    createdAt: now,
    updatedAt: now,
    status: finalWinner ? 'completed' : 'active',
    participants,
    participantText: input.participantText,
    settings: {
      mode: input.settings.mode,
      requestedSlots,
      bracketSize,
      presetLabel: input.settings.presetLabel,
      includeThirdPlace: input.settings.includeThirdPlace && supportsThirdPlace(bracketSize)
    },
    seeding,
    structure,
    manualWinners: {},
    bracket,
    winnerParticipantId: finalWinner,
    viewState: null
  };
}

export function recomputeTournament(
  tournament: TournamentRecord,
  manualWinners: Record<string, string>,
  options: {
    touch?: boolean;
  } = {}
): TournamentRecord {
  const { bracket, manualWinners: normalizedManualWinners } = resolveBracketState(
    tournament.structure,
    tournament.participants,
    tournament.seeding,
    manualWinners
  );
  const winnerParticipantId = bracket.matches[tournament.structure.finalMatchId].winnerParticipantId;
  const status: TournamentProgressStatus = winnerParticipantId ? 'completed' : 'active';
  const nextUpdatedAt = options.touch === false ? tournament.updatedAt : new Date().toISOString();

  return {
    ...tournament,
    updatedAt: nextUpdatedAt,
    manualWinners: normalizedManualWinners,
    bracket,
    winnerParticipantId,
    status
  };
}
