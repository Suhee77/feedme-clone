import { expect, test } from "vitest";

import { describeHttpFailure, parseHttpUrl } from "@/lib/extract-page";

test("실패한 응답은 원인과 응답 코드를 함께 알려준다", () => {
  const blocked = describeHttpFailure(403);
  expect(blocked.title).toBe("사이트가 접근을 막고 있습니다");
  expect(blocked.message).toContain("403");
  expect(describeHttpFailure(404).title).toBe("페이지를 찾을 수 없습니다");
  expect(describeHttpFailure(429).message).toContain("429");
  expect(describeHttpFailure(500).message).toContain("500");
});

test("http와 https 주소만 통과시킨다", () => {
  expect(parseHttpUrl("https://stephango.com/saw")?.hostname).toBe("stephango.com");
  expect(parseHttpUrl("ftp://example.com")).toBeNull();
  expect(parseHttpUrl("javascript:alert(1)")).toBeNull();
  expect(parseHttpUrl("not a url")).toBeNull();
  expect(parseHttpUrl(42)).toBeNull();
});
