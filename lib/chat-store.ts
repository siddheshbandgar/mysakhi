import 'server-only';
import type { UIMessage } from 'ai';
import { FieldValue } from 'firebase-admin/firestore';
import { getDb } from './firebase-admin';

// Firestore layout:
//   users/{uid}/chats/{chatId}         -> { title, createdAt, updatedAt }
//   users/{uid}/chats/{chatId}/data/messages -> { messages: UIMessage[] }
//
// Messages are stored as one JSON blob per chat (simple, fits the
// AI SDK's "persist the UIMessage array" model). If Firestore isn't
// configured yet, everything is a no-op so local dev still works.

export type { ChatMeta } from './types';
import type { ChatMeta } from './types';

function chatDoc(uid: string, chatId: string) {
  const db = getDb();
  if (!db) return null;
  return db.collection('users').doc(uid).collection('chats').doc(chatId);
}

export async function saveChat(
  uid: string,
  chatId: string,
  messages: UIMessage[]
) {
  const doc = chatDoc(uid, chatId);
  if (!doc) return;
  // Firestore rejects nested arrays/undefined; UIMessages are JSON-safe
  // once round-tripped.
  const safe = JSON.parse(JSON.stringify(messages));
  await doc.set(
    {
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
  await doc.collection('data').doc('messages').set({ messages: safe });
}

export async function loadChat(
  uid: string,
  chatId: string
): Promise<UIMessage[] | null> {
  const doc = chatDoc(uid, chatId);
  if (!doc) return null;
  const snap = await doc.collection('data').doc('messages').get();
  if (!snap.exists) return null;
  return (snap.data()?.messages as UIMessage[]) ?? null;
}

export async function setChatTitle(uid: string, chatId: string, title: string) {
  const doc = chatDoc(uid, chatId);
  if (!doc) return;
  await doc.set({ title }, { merge: true });
}

export async function listChats(uid: string): Promise<ChatMeta[]> {
  const db = getDb();
  if (!db) return [];
  const snap = await db
    .collection('users')
    .doc(uid)
    .collection('chats')
    .orderBy('updatedAt', 'desc')
    .limit(50)
    .get();
  return snap.docs.map(d => ({
    id: d.id,
    title: (d.data().title as string) ?? 'New chat',
    createdAt: d.data().createdAt?.toMillis?.() ?? 0,
    updatedAt: d.data().updatedAt?.toMillis?.() ?? 0,
  }));
}

export async function deleteChat(uid: string, chatId: string) {
  const doc = chatDoc(uid, chatId);
  if (!doc) return;
  await doc.collection('data').doc('messages').delete();
  await doc.delete();
}
