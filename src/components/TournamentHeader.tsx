import type { TournamentMode } from "../types/tournament";

interface TournamentHeaderProps {
  eyebrow: string;
  title: string;
  size: number;
  mode: TournamentMode;
  description: string;
}

function getModeLabel(mode: TournamentMode): string {
  return mode === "random" ? "랜덤 대진" : "직접 제작";
}

export function TournamentHeader({
  eyebrow,
  title,
  size,
  mode,
  description,
}: TournamentHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header__eyebrow">{eyebrow}</div>
      <div className="page-header__body">
        <div>
          <h1 className="page-header__title">{title}</h1>
          <p className="page-header__description">{description}</p>
        </div>

        <div className="meta-chips">
          <span className="meta-chip">{size}강</span>
          <span className="meta-chip meta-chip--accent">{getModeLabel(mode)}</span>
        </div>
      </div>
    </header>
  );
}
