import { memo } from "react";

interface ParticipantInputProps {
  index: number;
  value: string;
  duplicate: boolean;
  onChange: (index: number, value: string) => void;
}

const ParticipantInput = memo(function ParticipantInput({ index, value, duplicate, onChange }: ParticipantInputProps) {
  return (
    <label className={`participant-input${duplicate ? " participant-input--duplicate" : ""}`}>
      <span className="participant-input__meta">
        <span className="participant-input__seed">#{String(index + 1).padStart(2, "0")}</span>
        {duplicate ? <span className="participant-input__badge">중복 허용</span> : null}
      </span>
      <input
        className="participant-input__field"
        maxLength={24}
        onChange={(event) => onChange(index, event.target.value)}
        placeholder="참가자 이름"
        type="text"
        value={value}
      />
    </label>
  );
});

export default ParticipantInput;
