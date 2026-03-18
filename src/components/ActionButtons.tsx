import type { ButtonHTMLAttributes } from "react";

type ActionVariant = "primary" | "secondary" | "ghost";

interface ActionButtonConfig {
  label: string;
  variant?: ActionVariant;
  stretch?: boolean;
}

type ActionButtonProps = ActionButtonConfig &
  Pick<ButtonHTMLAttributes<HTMLButtonElement>, "disabled" | "onClick" | "type">;

interface ActionButtonsProps {
  actions: ActionButtonProps[];
}

function ActionButtons({ actions }: ActionButtonsProps) {
  return (
    <div className="action-buttons">
      {actions.map((action) => (
        <button
          key={action.label}
          className={`button button--${action.variant ?? "secondary"}${action.stretch ? " button--stretch" : ""}`}
          disabled={action.disabled}
          onClick={action.onClick}
          type={action.type ?? "button"}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}

export default ActionButtons;
