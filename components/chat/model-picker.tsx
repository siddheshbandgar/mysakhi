'use client';

import { CHAT_MODELS } from '@/lib/models';

export function ModelPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      aria-label="Choose model"
      className="cursor-pointer appearance-none rounded-lg border border-zinc-800 bg-zinc-900 bg-[linear-gradient(45deg,transparent_50%,#a1a1aa_50%),linear-gradient(135deg,#a1a1aa_50%,transparent_50%)] bg-[position:calc(100%-12px)_calc(50%-2px),calc(100%-8px)_calc(50%-2px)] bg-[size:4px_4px,4px_4px] bg-no-repeat px-3 py-1.5 pr-7 text-xs font-medium text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-800"
      title={CHAT_MODELS.find(m => m.id === value)?.description}
    >
      {CHAT_MODELS.map(m => (
        <option key={m.id} value={m.id}>
          {m.label}
        </option>
      ))}
    </select>
  );
}
