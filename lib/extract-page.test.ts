import { expect, test } from "vitest";

import { parseHttpUrl } from "@/lib/extract-page";

test("http와 https 주소만 통과시킨다", () => {
  expect(parseHttpUrl("https://stephango.com/saw")?.hostname).toBe("stephango.com");
  expect(parseHttpUrl("ftp://example.com")).toBeNull();
  expect(parseHttpUrl("javascript:alert(1)")).toBeNull();
  expect(parseHttpUrl("not a url")).toBeNull();
  expect(parseHttpUrl(42)).toBeNull();
});
