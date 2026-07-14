// Allowlist of OpenRouter model ids exposed in the UI picker.
// The id is sent from the client, so the server must validate against this list.
// Pricing checked 2026-07 via https://openrouter.ai/api/v1/models (all support tools).
export type ChatModel = {
  id: string;
  label: string;
  description: string;
};

export const CHAT_MODELS: ChatModel[] = [
  {
    id: 'deepseek/deepseek-v4-flash',
    label: 'DeepSeek V4 Flash',
    description: 'Default. $0.09/M in — cheapest solid tool-caller.',
  },
  {
    id: 'deepseek/deepseek-v3.2',
    label: 'DeepSeek V3.2',
    description: 'What Sakhi-era DeepSeek pricing looks like. $0.21/M in.',
  },
  {
    id: 'openai/gpt-5-nano',
    label: 'GPT-5 Nano',
    description: 'Cheapest OpenAI. $0.05/M in.',
  },
  {
    id: 'google/gemini-3-flash-preview',
    label: 'Gemini 3 Flash',
    description: 'Strong tool calling. $0.50/M in.',
  },
  {
    id: 'anthropic/claude-haiku-4.5',
    label: 'Claude Haiku 4.5',
    description: 'Most reliable in long agent loops. $1/M in.',
  },
];

export const DEFAULT_MODEL_ID = CHAT_MODELS[0].id;

// Cheap model used for auto-titling chats.
export const TITLE_MODEL_ID = 'openai/gpt-5-nano';

export function resolveModelId(requested: unknown): string {
  if (typeof requested === 'string' && CHAT_MODELS.some(m => m.id === requested)) {
    return requested;
  }
  return DEFAULT_MODEL_ID;
}
