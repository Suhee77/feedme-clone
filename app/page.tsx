import { Converter } from "@/components/converter";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <header className="flex items-center justify-between">
        <p className="font-heading text-lg font-bold tracking-tight">
          FeedMe
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            URL → Markdown
          </span>
        </p>
        <ThemeToggle />
      </header>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          웹 페이지를 Markdown으로 바꿔 LLM에 바로 넘기세요
        </h1>
        <p className="mt-1.5 text-muted-foreground">
          기사나 문서 URL을 붙여넣으면 본문만 깔끔하게 뽑아 드립니다.
        </p>
      </div>
      <Converter />
    </main>
  );
}
