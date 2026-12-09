export const PROMPT_PRESETS = [
  { id: "none", label: "없음", text: "" },
  { id: "summarize", label: "요약해줘", text: "요약해줘" },
  { id: "translate", label: "한국어로 번역해줘", text: "한국어로 번역해줘" },
  { id: "explain", label: "쉽게 설명해줘", text: "쉽게 설명해줘" },
  { id: "custom", label: "직접 입력", text: "" },
] as const;

export type LlmService = "chatgpt" | "claude";

// 인코딩 후 이 길이를 넘으면 주소에 담지 않고 클립보드로 대체한다.
export const MAX_ENCODED_LENGTH = 8000;

const LLM_HOME: Record<LlmService, string> = {
  chatgpt: "https://chatgpt.com/",
  claude: "https://claude.ai/new",
};

const LLM_PREFILL: Record<LlmService, string> = {
  chatgpt: "https://chatgpt.com/?q=",
  claude: "https://claude.ai/new?q=",
};

export function buildPayload(prompt: string, markdown: string) {
  return prompt ? `${prompt}\n\n${markdown}` : markdown;
}

/** 주소에 담을 수 있으면 URL, 너무 길면 null. */
export function buildLlmUrl(service: LlmService, payload: string) {
  const encoded = encodeURIComponent(payload);
  return encoded.length <= MAX_ENCODED_LENGTH
    ? LLM_PREFILL[service] + encoded
    : null;
}

export function llmHomeUrl(service: LlmService) {
  return LLM_HOME[service];
}

export function toFileName(title: string) {
  const base = title
    .replace(/[\/:*?"<>|\u0000-\u001f]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
  return `${base || "document"}.md`;
}
