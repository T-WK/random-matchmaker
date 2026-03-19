import { useCallback, useMemo } from "react";

import { useTournamentContext } from "../state/TournamentProvider";
import type {
  BracketRenderModel,
  ListedParticipant,
  SeedSlotView,
} from "../types/tournament";
import { buildBracketRenderModel, createPreviewEntrants } from "../utils/bracket";
import { findDuplicateNames } from "../utils/participants";

export function useBracketBuilder(): {
  setup: ReturnType<typeof useTournamentContext>["state"]["setup"];
  seedSlots: SeedSlotView[];
  participants: ListedParticipant[];
  duplicateNames: string[];
  participantCount: number;
  remainingSlots: number;
  bracketModel: BracketRenderModel | null;
  addParticipants: (names: string[]) => void;
  removeParticipant: (participantId: string) => void;
  clearParticipants: () => void;
  shuffleSeeds: () => void;
  updateSeedName: (seedIndex: number, name: string) => void;
  clearSeed: (seedIndex: number) => void;
  confirmBracket: () => void;
} {
  const { state, dispatch } = useTournamentContext();

  const participantMap = useMemo(
    () =>
      new Map(
        state.participants.map((participant) => [participant.id, participant] as const),
      ),
    [state.participants],
  );

  const seedSlots = useMemo<SeedSlotView[]>(
    () =>
      state.seedParticipantIds.map((participantId, seedIndex) => {
        const participant = participantId
          ? participantMap.get(participantId) ?? null
          : null;

        return {
          seedIndex,
          participantId,
          name: participant?.name ?? "BYE",
          isEmpty: !participant,
          isBye: !participant,
        };
      }),
    [participantMap, state.seedParticipantIds],
  );

  const participants = useMemo<ListedParticipant[]>(
    () =>
      seedSlots
        .filter((seedSlot): seedSlot is SeedSlotView & { participantId: string } =>
          Boolean(seedSlot.participantId),
        )
        .map((seedSlot) => {
          const participant = participantMap.get(seedSlot.participantId);

          return {
            id: participant?.id ?? seedSlot.participantId,
            name: participant?.name ?? seedSlot.name,
            seedIndex: seedSlot.seedIndex,
          };
        }),
    [participantMap, seedSlots],
  );

  const duplicateNames = useMemo(
    () => findDuplicateNames(participants.map((participant) => participant.name)),
    [participants],
  );

  const bracketModel = useMemo<BracketRenderModel | null>(() => {
    if (!state.setup || seedSlots.length === 0) {
      return null;
    }

    return buildBracketRenderModel(createPreviewEntrants(seedSlots));
  }, [seedSlots, state.setup]);

  const addParticipants = useCallback(
    (names: string[]) => {
      dispatch({
        type: "add-participants",
        payload: {
          names,
        },
      });
    },
    [dispatch],
  );

  const removeParticipant = useCallback(
    (participantId: string) => {
      dispatch({
        type: "remove-participant",
        payload: {
          participantId,
        },
      });
    },
    [dispatch],
  );

  const clearParticipants = useCallback(() => {
    dispatch({
      type: "clear-participants",
    });
  }, [dispatch]);

  const shuffleSeeds = useCallback(() => {
    dispatch({
      type: "shuffle-seeds",
    });
  }, [dispatch]);

  const updateSeedName = useCallback(
    (seedIndex: number, name: string) => {
      dispatch({
        type: "upsert-seed-name",
        payload: {
          seedIndex,
          name,
        },
      });
    },
    [dispatch],
  );

  const clearSeed = useCallback(
    (seedIndex: number) => {
      dispatch({
        type: "clear-seed",
        payload: {
          seedIndex,
        },
      });
    },
    [dispatch],
  );

  const confirmBracket = useCallback(() => {
    dispatch({
      type: "confirm-bracket",
    });
  }, [dispatch]);

  return {
    setup: state.setup,
    seedSlots,
    participants,
    duplicateNames,
    participantCount: participants.length,
    remainingSlots: state.setup ? state.setup.size - participants.length : 0,
    bracketModel,
    addParticipants,
    removeParticipant,
    clearParticipants,
    shuffleSeeds,
    updateSeedName,
    clearSeed,
    confirmBracket,
  };
}
