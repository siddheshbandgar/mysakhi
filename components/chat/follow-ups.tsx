'use client';

/** Beautiful UI follow-up chips after a completed answer. */
export function FollowUps({
  items,
  onPick,
}: {
  items: string[];
  onPick: (text: string) => void;
}) {
  if (items.length === 0) return null;

  return (
    <div className="mt-3">
      <p className="kicker">Follow-ups</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {items.map(item => (
          <button
            key={item}
            type="button"
            onClick={() => onPick(item)}
            className="rounded-[8px] bg-raised px-2.5 py-1.5 text-left text-[13px] leading-snug text-fg-muted shadow-[var(--shadow-hairline)] transition-colors hover:bg-overlay hover:text-fg"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

export function suggestFollowUps(userText: string, toolNames: string[]): string[] {
  const blob = `${userText} ${toolNames.join(' ')}`.toLowerCase();
  if (/gmail|inbox|mail|reply|unread/.test(blob)) {
    return ['Send those drafts', 'What still needs a reply?'];
  }
  if (/calendar|meeting|clash|schedule/.test(blob)) {
    return ['Tell everyone about the changes', 'Protect two hours of focus time'];
  }
  if (/linkedin|post|caption/.test(blob)) {
    return ['Make it shorter', 'Give me two other tones'];
  }
  if (/search console|clicks|pages/.test(blob)) {
    return ['Which pages should I fix first?', 'Draft the title rewrites'];
  }
  if (toolNames.length > 0) {
    return ['Do the next step', 'Show me what changed'];
  }
  return ['Do the next step', 'Make that shorter'];
}
