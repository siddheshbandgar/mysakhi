import type { ChatMeta } from '@/lib/types';

export type ChatGroup = {
  label: string;
  chats: ChatMeta[];
};

const DAY_MS = 86_400_000;

function startOfLocalDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Bucket chats by updatedAt into Today / Yesterday / week / month / older. */
export function groupChatsByDate(chats: ChatMeta[], now = Date.now()): ChatGroup[] {
  const todayStart = startOfLocalDay(new Date(now));
  const yesterdayStart = todayStart - DAY_MS;
  const weekStart = todayStart - 6 * DAY_MS;
  const monthStart = todayStart - 29 * DAY_MS;

  const buckets: Record<string, ChatMeta[]> = {
    Today: [],
    Yesterday: [],
    'Previous 7 days': [],
    'Previous 30 days': [],
    Older: [],
  };

  for (const chat of chats) {
    const t = chat.updatedAt || chat.createdAt || 0;
    if (t >= todayStart) buckets.Today.push(chat);
    else if (t >= yesterdayStart) buckets.Yesterday.push(chat);
    else if (t >= weekStart) buckets['Previous 7 days'].push(chat);
    else if (t >= monthStart) buckets['Previous 30 days'].push(chat);
    else buckets.Older.push(chat);
  }

  return Object.entries(buckets)
    .filter(([, list]) => list.length > 0)
    .map(([label, list]) => ({ label, chats: list }));
}
