import { useEffect, useState } from "react";

import { TournamentMetaForm } from "../components/TournamentMetaForm";
import { useTournamentSetup } from "../hooks/useTournamentSetup";
import type { BracketSize, TournamentMode } from "../types/tournament";

interface TournamentSetupPageProps {
  onStart: () => void;
}

export function TournamentSetupPage({ onStart }: TournamentSetupPageProps) {
  const { setup, initializeTournament } = useTournamentSetup();
  const [title, setTitle] = useState(setup?.title ?? "");
  const [size, setSize] = useState<BracketSize>(setup?.size ?? 8);
  const [mode, setMode] = useState<TournamentMode>(setup?.mode ?? "random");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (setup) {
      setTitle(setup.title);
      setSize(setup.size);
      setMode(setup.mode);
    }
  }, [setup]);

  const handleSubmit = () => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setErrorMessage("토너먼트 이름을 입력해 주세요.");
      return;
    }

    setErrorMessage(null);
    initializeTournament({
      title: trimmedTitle,
      size,
      mode,
    });
    onStart();
  };

  return (
    <main className="page-shell page-shell--setup">
      <div className="page-shell__backdrop" />
      <TournamentMetaForm
        title={title}
        size={size}
        mode={mode}
        errorMessage={errorMessage}
        onTitleChange={setTitle}
        onSizeChange={setSize}
        onModeChange={setMode}
        onSubmit={handleSubmit}
      />
    </main>
  );
}
