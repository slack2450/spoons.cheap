import type { CSSProperties } from 'react';

export function StoryTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: T; label: string; disabled?: boolean }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="ws-tabs" role="group" aria-label={label}>
      <div
        className="ws-tab-track"
        style={
          {
            '--tab-count': options.length,
            '--tab-index': Math.max(
              0,
              options.findIndex((option) => option.id === value)
            ),
          } as CSSProperties
        }
      >
        <span aria-hidden="true" className="ws-tab-highlight" />
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={value === option.id}
            disabled={option.disabled}
            onClick={(event) => {
              event.stopPropagation();
              onChange(option.id);
            }}
          >
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
