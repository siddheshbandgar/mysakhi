// Shared types safe to import from both server and client code.
export type ChatMeta = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
};

export type AppConnection = {
  slug: string;
  name: string;
  status: 'connected' | 'disconnected';
  connectionId?: string;
};
