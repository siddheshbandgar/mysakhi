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
      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-zinc-300 outline-none hover:border-zinc-600"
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
