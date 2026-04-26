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

export function isPowerOfTwo(value: number): boolean {
  return value >= 2 && Number.isInteger(value) && (value & (value - 1)) === 0;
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

function createPowerOfTwoStructure(
  size: number,
  requestedSlots: number,
  includeThirdPlace: boolean
): BracketStructure {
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

interface BalancedBuildResult {
  source: MatchSource;
  height: number;
}

interface BalancedMatchMeta {
  startSeedIndex: number;
  seedCount: number;
}

function splitParticipantCount(count: number): [number, number] {
  if (count === 2) {
    return [1, 1];
  }

  if (count === 3) {
    return [2, 1];
  }

  const leftCount = Math.floor(count / 2);
  return [leftCount, count - leftCount];
}

function createBalancedRoundTitle(
  roundIndex: number,
  matchIds: string[],
  matches: Record<string, BracketStructureMatch>
): string {
  if (matchIds.every((matchId) => matches[matchId].classification === 'final')) {
    return '결승';
  }

  if (matchIds.every((matchId) => matches[matchId].classification === 'semifinal')) {
    return '준결승';
  }

  return `${roundIndex + 1}라운드`;
}

function createBalancedStructure(
  size: number,
  requestedSlots: number,
  includeThirdPlace: boolean
): BracketStructure {
  const matches: Record<string, BracketStructureMatch> = {};
  const matchMeta = new Map<string, BalancedMatchMeta>();
  let matchSequence = 0;

  function buildSubtree(startSeedIndex: number, seedCount: number): BalancedBuildResult {
    if (seedCount === 1) {
      return {
        source: { type: 'seed', seedIndex: startSeedIndex },
        height: 0
      };
    }

    const [leftCount, rightCount] = splitParticipantCount(seedCount);
    const left = buildSubtree(startSeedIndex, leftCount);
    const right = buildSubtree(startSeedIndex + leftCount, rightCount);
    const id = `main-m${matchSequence}`;
    const height = Math.max(left.height, right.height) + 1;

    matchSequence += 1;

    matches[id] = {
      id,
      bracket: 'main',
      roundIndex: height - 1,
      order: 0,
      label: '',
      classification: 'standard',
      sources: [left.source, right.source]
    };
    matchMeta.set(id, {
      startSeedIndex,
      seedCount
    });

    if (left.source.type === 'winner') {
      matches[left.source.matchId].next = {
        matchId: id,
        slotIndex: 0
      };
    }

    if (right.source.type === 'winner') {
      matches[right.source.matchId].next = {
        matchId: id,
        slotIndex: 1
      };
    }

    return {
      source: { type: 'winner', matchId: id },
      height
    };
  }

  const root = buildSubtree(0, size);

  if (root.source.type !== 'winner') {
    throw new Error('토너먼트 브래킷은 최소 2명 이상이어야 합니다.');
  }

  const finalMatchId = root.source.matchId;
  const finalMatch = matches[finalMatchId];
  const semifinalMatchIds = finalMatch.sources
    .filter((source): source is { type: 'winner'; matchId: string } => source.type === 'winner')
    .map((source) => source.matchId);
  const sortedSemifinalMatchIds = [...semifinalMatchIds].sort(
    (left, right) =>
      (matchMeta.get(left)?.startSeedIndex ?? 0) - (matchMeta.get(right)?.startSeedIndex ?? 0)
  );
  const semifinalOrder = new Map(sortedSemifinalMatchIds.map((matchId, index) => [matchId, index]));

  finalMatch.classification = 'final';
  sortedSemifinalMatchIds.forEach((matchId) => {
    matches[matchId].classification = 'semifinal';
  });

  const roundEntries = new Map<number, BracketStructureMatch[]>();

  Object.values(matches).forEach((match) => {
    const entries = roundEntries.get(match.roundIndex) ?? [];
    entries.push(match);
    roundEntries.set(match.roundIndex, entries);
  });

  const standardMatchOrder = new Map<string, number>();
  let standardMatchCount = 0;
  const rounds: BracketStructureRound[] = [...roundEntries.entries()]
    .sort(([leftRoundIndex], [rightRoundIndex]) => leftRoundIndex - rightRoundIndex)
    .map(([roundIndex, entries]) => {
      const orderedEntries = entries.sort((left, right) => {
        const leftMeta = matchMeta.get(left.id);
        const rightMeta = matchMeta.get(right.id);
        return (leftMeta?.startSeedIndex ?? 0) - (rightMeta?.startSeedIndex ?? 0);
      });

      orderedEntries.forEach((match, order) => {
        match.order = order;

        if (match.classification === 'standard') {
          standardMatchCount += 1;
          standardMatchOrder.set(match.id, standardMatchCount);
        }
      });

      const matchIds = orderedEntries.map((match) => match.id);

      return {
        id: `round-main-${roundIndex}`,
        bracket: 'main',
        roundIndex,
        title: createBalancedRoundTitle(roundIndex, matchIds, matches),
        matchIds
      };
    });

  Object.values(matches).forEach((match) => {
    if (match.classification === 'final') {
      match.label = '결승전';
      return;
    }

    if (match.classification === 'semifinal') {
      match.label = `준결승 ${(semifinalOrder.get(match.id) ?? match.order) + 1}`;
      return;
    }

    match.label = `매치${standardMatchOrder.get(match.id) ?? match.order + 1}`;
  });

  const thirdPlaceEnabled =
    includeThirdPlace && supportsThirdPlace(size) && sortedSemifinalMatchIds.length === 2;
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
        { type: 'loser', matchId: sortedSemifinalMatchIds[0] },
        { type: 'loser', matchId: sortedSemifinalMatchIds[1] }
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
    finalMatchId,
    semifinalMatchIds: sortedSemifinalMatchIds,
    thirdPlaceMatchId
  };
}

function createStructure(size: number, requestedSlots: number, includeThirdPlace: boolean): BracketStructure {
  return isPowerOfTwo(size)
    ? createPowerOfTwoStructure(size, requestedSlots, includeThirdPlace)
    : createBalancedStructure(size, requestedSlots, includeThirdPlace);
}

function createSeeding(participants: Participant[], bracketSize: number): SeedSlot[] {
  return Array.from({ length: bracketSize }, (_, seedIndex) => {
    const participant = participants[seedIndex] ?? null;

    return {
      seedIndex,
      participantId: participant?.id ?? null,
      isStructuralBye: participant === null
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
  const participants = input.participants.map(createParticipant);
  const bracketSize = Math.max(2, participants.length);
  const structure = createStructure(bracketSize, requestedSlots, input.settings.includeThirdPlace);
  const seeding = createSeeding(participants, bracketSize);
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
      includeThirdPlace: Boolean(structure.thirdPlaceMatchId)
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
