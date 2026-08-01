'use client';

import { CHAT_MODELS } from '@/lib/models';

export function ModelPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const active = CHAT_MODELS.find(m => m.id === value);

  return (
    <div className="group relative inline-flex items-center">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        aria-label="Choose model"
        title={active?.description}
        className="cursor-pointer appearance-none rounded-lg border border-transparent bg-transparent py-1.5 pl-2.5 pr-7 text-xs font-medium text-fg-muted transition-colors hover:border-line hover:bg-raised hover:text-fg"
      >
        {CHAT_MODELS.map(m => (
          <option key={m.id} value={m.id}>
            {m.label}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 12 12"
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 h-3 w-3 text-fg-faint transition-colors group-hover:text-fg-muted"
      >
        <path
          d="M3.2 5 6 7.6 8.8 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
