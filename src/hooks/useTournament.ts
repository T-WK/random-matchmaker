import { startTransition, useCallback, useEffect, useMemo, useState } from "react";
import type { GenerationMode, Round, TournamentPhase, TournamentSize } from "../types/tournament";
import { updateManualSlotName } from "../utils/bracket";
import {
  countBracketParticipants,
  countParticipants,
  createEmptyParticipantList,
  extractDuplicateNames,
  getByeCount,
  getFirstRoundNames,
  resizeParticipantNames,
} from "../utils/tournamentHelpers";
import { useBracketGenerator } from "./useBracketGenerator";
import { useTournamentProgress } from "./useTournamentProgress";

export function useTournament() {
  const [size, setSize] = useState<TournamentSize>(8);
  const [mode, setMode] = useState<GenerationMode>("random");
  const [phase, setPhase] = useState<TournamentPhase>("setup");
  const [randomParticipants, setRandomParticipants] = useState<string[]>(() => createEmptyParticipantList(8));
  const [manualBracket, setManualBracket] = useState<Round[] | null>(null);
  const [activeBracket, setActiveBracket] = useState<Round[] | null>(null);
  const [revealCount, setRevealCount] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [winnerBannerVisible, setWinnerBannerVisible] = useState(false);

  const { createManualTournament, createRandomTournament, confirmManualTournament } = useBracketGenerator();
  const { champion, lastInteraction, resetSelections, rounds, selectWinner } = useTournamentProgress(activeBracket);

  const randomParticipantCount = useMemo(() => countParticipants(randomParticipants), [randomParticipants]);
  const randomDuplicates = useMemo(() => extractDuplicateNames(randomParticipants), [randomParticipants]);
  const manualNames = useMemo(() => getFirstRoundNames(manualBracket), [manualBracket]);
  const manualParticipantCount = useMemo(() => countParticipants(manualNames), [manualNames]);
  const manualDuplicates = useMemo(() => extractDuplicateNames(manualNames), [manualNames]);

  useEffect(() => {
    if (phase !== "randomReveal" || !activeBracket) {
      return undefined;
    }

    const totalMatches = activeBracket[0]?.matches.length ?? 0;

    if (revealCount >= totalMatches) {
      setPhase("randomPreview");
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setRevealCount((currentRevealCount) => currentRevealCount + 1);
    }, revealCount === 0 ? 320 : 380);

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeBracket, phase, revealCount]);

  useEffect(() => {
    if (phase === "live" && champion) {
      setPhase("completed");
      setWinnerBannerVisible(true);
      setNotice("우승자가 결정되었습니다. 결과 창을 닫고 최종 브래킷을 확인할 수 있습니다.");
    }
  }, [champion, phase]);

  const displayRounds = phase === "manualEdit" ? manualBracket ?? [] : rounds;

  const handleSizeChange = useCallback((nextSize: TournamentSize) => {
    setSize(nextSize);
    setRandomParticipants((currentParticipants) => resizeParticipantNames(currentParticipants, nextSize));
    setNotice(null);
  }, []);

  const handleModeChange = useCallback((nextMode: GenerationMode) => {
    setMode(nextMode);
    setNotice(null);
  }, []);

  const handleRandomParticipantChange = useCallback((index: number, nextValue: string) => {
    setRandomParticipants((currentParticipants) =>
      currentParticipants.map((participant, participantIndex) =>
        participantIndex === index ? nextValue : participant,
      ),
    );
  }, []);

  const handleGenerateRandom = useCallback(() => {
    if (randomParticipantCount === 0) {
      setNotice("참가자를 1명 이상 입력해 주세요.");
      return;
    }

    const bracket = createRandomTournament(size, randomParticipants);

    startTransition(() => {
      resetSelections();
      setActiveBracket(bracket);
      setRevealCount(0);
      setPhase("randomReveal");
      setWinnerBannerVisible(false);
      setNotice(
        randomParticipantCount === 1
          ? "1명만 입력되어 남은 자리는 자동 부전승으로 채워집니다."
          : "대진을 순차적으로 공개합니다. 공개가 끝나면 확정할 수 있습니다.",
      );
    });
  }, [createRandomTournament, randomParticipantCount, randomParticipants, resetSelections, size]);

  const handleRegenerateRandom = useCallback(() => {
    const bracket = createRandomTournament(size, randomParticipants);

    startTransition(() => {
      resetSelections();
      setActiveBracket(bracket);
      setRevealCount(0);
      setPhase("randomReveal");
      setWinnerBannerVisible(false);
      setNotice("참가자 목록은 유지한 채 대진만 다시 섞었습니다.");
    });
  }, [createRandomTournament, randomParticipants, resetSelections, size]);

  const handleCreateManualBracket = useCallback(() => {
    const bracket = createManualTournament(size);

    startTransition(() => {
      resetSelections();
      setManualBracket(bracket);
      setActiveBracket(null);
      setPhase("manualEdit");
      setWinnerBannerVisible(false);
      setNotice("첫 라운드 슬롯에 이름을 입력한 뒤 대진표를 확정하세요.");
    });
  }, [createManualTournament, resetSelections, size]);

  const handleManualSlotChange = useCallback((matchId: string, slotIndex: 0 | 1, value: string) => {
    setManualBracket((currentBracket) => {
      if (!currentBracket) {
        return currentBracket;
      }

      return updateManualSlotName(currentBracket, matchId, slotIndex, value);
    });
  }, []);

  const handleConfirmManualBracket = useCallback(() => {
    if (!manualBracket) {
      return;
    }

    if (manualParticipantCount === 0) {
      setNotice("빈 대진표만으로는 진행할 수 없습니다. 참가자를 최소 1명 입력해 주세요.");
      return;
    }

    const finalizedBracket = confirmManualTournament(manualBracket);

    startTransition(() => {
      resetSelections();
      setActiveBracket(finalizedBracket);
      setPhase("live");
      setWinnerBannerVisible(false);
      setNotice(
        manualParticipantCount === 1
          ? "1명만 등록되어 자동 우승 경로가 생성됩니다."
          : "승자를 클릭하면 다음 라운드 슬롯으로 자동 진출합니다.",
      );
    });
  }, [confirmManualTournament, manualBracket, manualParticipantCount, resetSelections]);

  const handleConfirmRandomBracket = useCallback(() => {
    setPhase("live");
    setWinnerBannerVisible(false);
    setNotice("승자를 클릭하면 다음 라운드로 자동 반영됩니다.");
  }, []);

  const handleBackToSetup = useCallback(() => {
    startTransition(() => {
      resetSelections();
      setActiveBracket(null);
      setManualBracket(null);
      setRevealCount(0);
      setPhase("setup");
      setWinnerBannerVisible(false);
      setNotice(null);
    });
  }, [resetSelections]);

  const handleReviewResults = useCallback(() => {
    setWinnerBannerVisible(false);
    setNotice("최종 대진 결과를 아래 브래킷에서 확인할 수 있습니다.");
  }, []);

  const handleSelectWinner = useCallback(
    (matchId: string, entrantId: string) => {
      if (phase !== "live") {
        return;
      }

      selectWinner(matchId, entrantId);
    },
    [phase, selectWinner],
  );

  return {
    activeBracket,
    champion,
    displayRounds,
    handleBackToSetup,
    handleConfirmManualBracket,
    handleConfirmRandomBracket,
    handleCreateManualBracket,
    handleGenerateRandom,
    handleManualSlotChange,
    handleModeChange,
    handleRandomParticipantChange,
    handleRegenerateRandom,
    handleReviewResults,
    handleSelectWinner,
    handleSizeChange,
    lastInteraction,
    manualBracket,
    manualByeCount: getByeCount(size, countBracketParticipants(manualBracket)),
    manualDuplicates,
    manualParticipantCount,
    mode,
    notice,
    phase,
    randomByeCount: getByeCount(size, randomParticipantCount),
    randomDuplicates,
    randomParticipantCount,
    randomParticipants,
    revealCount,
    size,
    winnerBannerVisible,
  };
}