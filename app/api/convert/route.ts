import { ExtractError, extractPage, parseHttpUrl } from "@/lib/extract-page";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const url = parseHttpUrl(body?.url);
  if (!url) {
    return Response.json(
      {
        title: "올바른 주소가 아닙니다",
        message: "http:// 또는 https://로 시작하는 웹 페이지 주소를 입력해 주세요.",
      },
      { status: 400 },
    );
  }
  try {
    return Response.json(await extractPage(url));
  } catch (error) {
    if (error instanceof ExtractError) {
      return Response.json(
        { title: error.title, message: error.message },
        { status: error.status },
      );
    }
    return Response.json(
      {
        title: "본문을 추출하지 못했습니다",
        message: "변환 중 알 수 없는 오류가 났습니다. 다른 주소로 다시 시도해 보세요.",
      },
      { status: 500 },
    );
  }
}
