import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type PropsWithChildren,
} from "react";

import type {
  ParticipantEntry,
  TournamentPlayState,
  TournamentSetup,
  TournamentState,
} from "../types/tournament";
import {
  fillSeedsRandomly,
  fillSeedsSequentially,
  parseSingleParticipant,
  reshuffleSeedAssignments,
} from "../utils/participants";

type TournamentAction =
  | {
      type: "initialize-tournament";
      payload: TournamentSetup;
    }
  | {
      type: "add-participants";
      payload: {
        names: string[];
      };
    }
  | {
      type: "remove-participant";
      payload: {
        participantId: string;
      };
    }
  | {
      type: "clear-participants";
    }
  | {
      type: "shuffle-seeds";
    }
  | {
      type: "upsert-seed-name";
      payload: {
        seedIndex: number;
        name: string;
      };
    }
  | {
      type: "clear-seed";
      payload: {
        seedIndex: number;
      };
    }
  | {
      type: "confirm-bracket";
    }
  | {
      type: "select-winner";
      payload: {
        matchId: string;
        entrantId: string;
      };
    }
  | {
      type: "reset-play";
    }
  | {
      type: "reset-tournament";
    };

const initialState: TournamentState = {
  setup: null,
  participants: [],
  seedParticipantIds: [],
  play: null,
};

function createParticipant(name: string): ParticipantEntry {
  return {
    id: `participant-${globalThis.crypto.randomUUID()}`,
    name,
  };
}

function removeParticipantFromSeeds(
  seedParticipantIds: Array<string | null>,
  participantId: string,
): Array<string | null> {
  return seedParticipantIds.map((currentId) =>
    currentId === participantId ? null : currentId,
  );
}

function buildPlayState(state: TournamentState): TournamentPlayState | null {
  if (!state.setup) {
    return null;
  }

  const participantMap = new Map(
    state.participants.map((participant) => [participant.id, participant] as const),
  );

  return {
    confirmedSeeds: state.seedParticipantIds.map((participantId, seedIndex) => {
      const participant = participantId ? participantMap.get(participantId) ?? null : null;

      return {
        seedIndex,
        entrant: participant
          ? {
              id: participant.id,
              name: participant.name,
              isBye: false,
              participantId: participant.id,
            }
          : {
              id: `bye-${seedIndex}`,
              name: "BYE",
              isBye: true,
              participantId: null,
            },
      };
    }),
    selectedWinnerIds: {},
  };
}

function tournamentReducer(
  state: TournamentState,
  action: TournamentAction,
): TournamentState {
  switch (action.type) {
    case "initialize-tournament":
      return {
        setup: action.payload,
        participants: [],
        seedParticipantIds: Array<string | null>(action.payload.size).fill(null),
        play: null,
      };
    case "add-participants": {
      if (!state.setup) {
        return state;
      }

      const remainingCapacity = state.setup.size - state.participants.length;
      const acceptedNames = action.payload.names.slice(0, remainingCapacity);

      if (acceptedNames.length === 0) {
        return state;
      }

      const createdParticipants = acceptedNames.map(createParticipant);
      const createdParticipantIds = createdParticipants.map((participant) => participant.id);
      const seedParticipantIds =
        state.setup.mode === "random"
          ? fillSeedsRandomly(state.seedParticipantIds, createdParticipantIds)
          : fillSeedsSequentially(state.seedParticipantIds, createdParticipantIds);

      return {
        ...state,
        participants: [...state.participants, ...createdParticipants],
        seedParticipantIds,
        play: null,
      };
    }
    case "remove-participant": {
      const nextParticipants = state.participants.filter(
        (participant) => participant.id !== action.payload.participantId,
      );

      return {
        ...state,
        participants: nextParticipants,
        seedParticipantIds: removeParticipantFromSeeds(
          state.seedParticipantIds,
          action.payload.participantId,
        ),
        play: null,
      };
    }
    case "clear-participants":
      return {
        ...state,
        participants: [],
        seedParticipantIds: state.setup
          ? Array<string | null>(state.setup.size).fill(null)
          : [],
        play: null,
      };
    case "shuffle-seeds": {
      if (!state.setup || state.setup.mode !== "random") {
        return state;
      }

      const participantIds = state.seedParticipantIds.filter(
        (participantId): participantId is string => participantId !== null,
      );

      return {
        ...state,
        seedParticipantIds: reshuffleSeedAssignments(
          state.setup.size,
          participantIds,
        ),
        play: null,
      };
    }
    case "upsert-seed-name": {
      if (!state.setup || action.payload.seedIndex >= state.seedParticipantIds.length) {
        return state;
      }

      const parsedName = parseSingleParticipant(action.payload.name);

      if (!parsedName) {
        return state;
      }

      const currentParticipantId = state.seedParticipantIds[action.payload.seedIndex];

      if (currentParticipantId) {
        return {
          ...state,
          participants: state.participants.map((participant) =>
            participant.id === currentParticipantId
              ? { ...participant, name: parsedName }
              : participant,
          ),
          play: null,
        };
      }

      if (state.participants.length >= state.setup.size) {
        return state;
      }

      const createdParticipant = createParticipant(parsedName);
      const nextSeedParticipantIds = [...state.seedParticipantIds];
      nextSeedParticipantIds[action.payload.seedIndex] = createdParticipant.id;

      return {
        ...state,
        participants: [...state.participants, createdParticipant],
        seedParticipantIds: nextSeedParticipantIds,
        play: null,
      };
    }
    case "clear-seed": {
      const participantId = state.seedParticipantIds[action.payload.seedIndex];

      if (!participantId) {
        return state;
      }

      return {
        ...state,
        participants: state.participants.filter(
          (participant) => participant.id !== participantId,
        ),
        seedParticipantIds: removeParticipantFromSeeds(
          state.seedParticipantIds,
          participantId,
        ),
        play: null,
      };
    }
    case "confirm-bracket":
      return {
        ...state,
        play: buildPlayState(state),
      };
    case "select-winner": {
      if (!state.play) {
        return state;
      }

      return {
        ...state,
        play: {
          ...state.play,
          selectedWinnerIds: {
            ...state.play.selectedWinnerIds,
            [action.payload.matchId]: action.payload.entrantId,
          },
        },
      };
    }
    case "reset-play":
      return {
        ...state,
        play: state.play
          ? {
              ...state.play,
              selectedWinnerIds: {},
            }
          : null,
      };
    case "reset-tournament":
      return initialState;
    default:
      return state;
  }
}

interface TournamentContextValue {
  state: TournamentState;
  dispatch: Dispatch<TournamentAction>;
}

const TournamentContext = createContext<TournamentContextValue | null>(null);

export function TournamentProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(tournamentReducer, initialState);

  const contextValue = useMemo(
    () => ({
      state,
      dispatch,
    }),
    [state],
  );

  return (
    <TournamentContext.Provider value={contextValue}>
      {children}
    </TournamentContext.Provider>
  );
}

export function useTournamentContext(): TournamentContextValue {
  const context = useContext(TournamentContext);

  if (!context) {
    throw new Error("useTournamentContext must be used within TournamentProvider.");
  }

  return context;
}
