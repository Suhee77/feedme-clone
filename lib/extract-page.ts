import { JSDOM } from "jsdom";
import { Defuddle } from "defuddle/node";

export type ExtractedPage = {
  title: string;
  author: string;
  site: string;
  published: string;
  markdown: string;
};

export class ExtractError extends Error {
  constructor(
    public title: string,
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export function parseHttpUrl(input: unknown): URL | null {
  if (typeof input !== "string") return null;
  try {
    const url = new URL(input.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

export async function extractPage(url: URL): Promise<ExtractedPage> {
  let html: string;
  try {
    const res = await fetch(url, {
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; FeedMeBot/1.0)",
        accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      throw new ExtractError(
        "페이지를 가져오지 못했습니다",
        `서버가 ${res.status} 응답을 돌려줬습니다. 주소를 확인하거나 다른 주소로 시도해 보세요.`,
        502,
      );
    }
    html = await res.text();
  } catch (error) {
    if (error instanceof ExtractError) throw error;
    throw new ExtractError(
      "페이지를 가져오지 못했습니다",
      "주소에 접속할 수 없거나 응답이 너무 늦습니다. 주소를 확인해 주세요.",
      502,
    );
  }

  const dom = new JSDOM(html, { url: url.href });
  const result = await Defuddle(dom, url.href, { markdown: true });
  const markdown = result.content?.trim() ?? "";
  if (!markdown) {
    throw new ExtractError(
      "본문을 추출하지 못했습니다",
      "로그인이 필요하거나 자바스크립트로 본문을 그리는 페이지일 수 있습니다. 다른 주소로 다시 시도해 보세요.",
      422,
    );
  }
  return {
    title: result.title || url.hostname,
    author: result.author || "",
    site: result.site || "",
    published: result.published || "",
    markdown,
  };
}
