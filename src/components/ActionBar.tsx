interface ActionItem {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
}

interface ActionBarProps {
  actions: ActionItem[];
}

export function ActionBar({ actions }: ActionBarProps) {
  return (
    <div className="action-bar">
      {actions.map((action) => (
        <button
          key={action.label}
          className={`button button--${action.variant ?? "secondary"}`}
          type="button"
          disabled={action.disabled}
          onClick={action.onClick}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}
