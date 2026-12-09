import { expect, test } from "vitest";

import {
  MAX_ENCODED_LENGTH,
  buildLlmUrl,
  buildPayload,
  toFileName,
} from "@/lib/export";

test("프롬프트가 있으면 빈 줄을 사이에 두고 본문 앞에 붙는다", () => {
  expect(buildPayload("요약해줘", "본문")).toBe("요약해줘\n\n본문");
});

test("프롬프트가 없으면 본문만 남는다", () => {
  expect(buildPayload("", "본문")).toBe("본문");
});

test("짧으면 서비스별 주소에 인코딩해 담는다", () => {
  expect(buildLlmUrl("chatgpt", "가 나")).toBe(
    `https://chatgpt.com/?q=${encodeURIComponent("가 나")}`,
  );
  expect(buildLlmUrl("claude", "x")).toBe("https://claude.ai/new?q=x");
});

test("인코딩 후 한도를 넘으면 null을 돌려준다", () => {
  expect(buildLlmUrl("claude", "가".repeat(MAX_ENCODED_LENGTH))).toBeNull();
});

test("파일명은 제목으로 만들고 금지 문자를 뺀다", () => {
  expect(toFileName('Use the saw: fear/the "saw"')).toBe("Use-the-saw-fearthe-saw.md");
  expect(toFileName("   ")).toBe("document.md");
});
