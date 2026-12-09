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

export function describeHttpFailure(status: number): {
  title: string;
  message: string;
} {
  if (status === 401 || status === 403) {
    return {
      title: "사이트가 접근을 막고 있습니다",
      message: `응답 코드 ${status}. 로그인이 필요하거나 봇 차단(예: Cloudflare 검증)이 걸린 페이지일 수 있습니다. 브라우저에서 본문을 직접 복사하거나 다른 주소로 시도해 보세요.`,
    };
  }
  if (status === 404 || status === 410) {
    return {
      title: "페이지를 찾을 수 없습니다",
      message: `응답 코드 ${status}. 주소가 틀렸거나 삭제된 페이지입니다. 주소를 확인해 주세요.`,
    };
  }
  if (status === 429) {
    return {
      title: "요청이 너무 많아 거절되었습니다",
      message: `응답 코드 ${status}. 사이트가 요청 횟수를 제한하고 있습니다. 잠시 뒤 다시 시도해 주세요.`,
    };
  }
  return {
    title: "페이지를 가져오지 못했습니다",
    message: `응답 코드 ${status}. 주소를 확인하거나 다른 주소로 시도해 보세요.`,
  };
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
      const { title, message } = describeHttpFailure(res.status);
      throw new ExtractError(title, message, 502);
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
