"use client";

import { XIcon } from "lucide-react";
import { useRef, useState } from "react";

import { MarkdownView } from "@/components/markdown-view";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  PROMPT_PRESETS,
  buildLlmUrl,
  buildPayload,
  llmHomeUrl,
  toFileName,
  type LlmService,
} from "@/lib/export";

type Result = {
  title: string;
  author: string;
  site: string;
  published: string;
  markdown: string;
};
type ErrorInfo = { title: string; message: string };
type Status = { text: string; notice: boolean } | null;

const LLM_LABEL: Record<LlmService, string> = {
  chatgpt: "ChatGPT",
  claude: "Claude",
};

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
}

export function Converter() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<ErrorInfo | null>(null);
  const [presetId, setPresetId] = useState("none");
  const [custom, setCustom] = useState("");
  const [status, setStatus] = useState<Status>(null);
  const [copied, setCopied] = useState(false);
  const requestId = useRef(0);
  const statusTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function say(text: string, notice = false) {
    clearTimeout(statusTimer.current);
    setStatus(text ? { text, notice } : null);
    if (text && !notice) {
      statusTimer.current = setTimeout(() => setStatus(null), 2500);
    }
  }

  function resetPrompt() {
    setPresetId("none");
    setCustom("");
    say("");
  }

  function clearAll() {
    requestId.current++;
    setUrl("");
    setResult(null);
    setError(null);
    setLoading(false);
    resetPrompt();
  }

  async function convert(event: React.FormEvent) {
    event.preventDefault();
    const id = ++requestId.current;
    setError(null);
    setResult(null);
    resetPrompt();
    setLoading(true);
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (id !== requestId.current) return;
      if (res.ok) setResult(data);
      else setError({ title: data.title, message: data.message });
    } catch {
      if (id !== requestId.current) return;
      setError({
        title: "변환에 실패했습니다",
        message: "서버에 연결할 수 없습니다. 잠시 뒤 다시 시도해 주세요.",
      });
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }

  async function copyMarkdown() {
    if (!result) return;
    await navigator.clipboard.writeText(result.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
    say("Markdown을 클립보드에 복사했습니다.");
  }

  function download() {
    if (!result) return;
    const name = toFileName(result.title);
    const href = URL.createObjectURL(
      new Blob([result.markdown], { type: "text/markdown;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = href;
    a.download = name;
    a.click();
    URL.revokeObjectURL(href);
    say(`${name} 다운로드를 시작했습니다.`);
  }

  function openLlm(service: LlmService) {
    if (!result) return;
    const preset = PROMPT_PRESETS.find((p) => p.id === presetId)!;
    const prompt = preset.id === "custom" ? custom.trim() : preset.text;
    if (preset.id === "custom" && !prompt) {
      say("직접 입력한 프롬프트가 비어 있습니다. 내용을 입력하거나 다른 항목을 선택해 주세요.");
      return;
    }
    const payload = buildPayload(prompt, result.markdown);
    const prefilled = buildLlmUrl(service, payload);
    if (prefilled) {
      window.open(prefilled, "_blank", "noopener,noreferrer");
      say(
        `${LLM_LABEL[service]}를 새 탭에서 엽니다. ${prompt ? `「${prompt}」와 본문이` : "본문이"} 입력창에 채워집니다.`,
        true,
      );
    } else {
      window.open(llmHomeUrl(service), "_blank", "noopener,noreferrer");
      void navigator.clipboard.writeText(payload);
      say(
        `본문이 길어 프롬프트와 함께 클립보드에 복사했습니다. ${LLM_LABEL[service]} 입력창에 붙여넣기 하세요.`,
        true,
      );
    }
  }

  const meta = result
    ? [
        ...new Set(
          [result.author, result.site, formatDate(result.published)].filter(Boolean),
        ),
      ]
    : [];

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={convert} className="flex flex-col gap-2 sm:flex-row" noValidate>
        <div className="relative min-w-0 flex-1">
          <Input
            type="text"
            inputMode="url"
            autoComplete="off"
            placeholder="https://example.com/article"
            aria-label="변환할 페이지 URL"
            className="h-11 pr-11"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          {url && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="지우기"
              title="지우기"
              className="absolute top-1.5 right-1.5 text-muted-foreground"
              onClick={clearAll}
            >
              <XIcon />
            </Button>
          )}
        </div>
        <Button type="submit" size="lg" className="h-11 px-5" disabled={loading}>
          변환
        </Button>
      </form>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>{error.title}</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      {loading && (
        <Card aria-busy="true" aria-label="변환 중">
          <CardHeader className="gap-3">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Skeleton className="h-4" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-3/5" />
          </CardContent>
        </Card>
      )}

      {result && !loading && (
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl leading-snug">{result.title}</CardTitle>
              {meta.length > 0 && (
                <CardDescription className="flex flex-wrap gap-x-3">
                  {meta.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </CardDescription>
              )}
            </CardHeader>
            <Separator />
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" className="max-sm:flex-1" onClick={copyMarkdown}>
                  {copied ? "복사됨 ✓" : "복사하기"}
                </Button>
                <Button variant="outline" className="max-sm:flex-1" onClick={download}>
                  .md 다운로드
                </Button>
              </div>
              <Separator />
              <h3 className="text-sm font-medium text-muted-foreground">
                LLM으로 열 때 앞에 붙일 프롬프트
              </h3>
              <ToggleGroup
                variant="outline"
                spacing={2}
                className="flex-wrap"
                aria-label="프롬프트 선택"
                value={[presetId]}
                onValueChange={(v) => v[0] && setPresetId(v[0])}
              >
                {PROMPT_PRESETS.map((p) => (
                  <ToggleGroupItem key={p.id} value={p.id}>
                    {p.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              {presetId === "custom" && (
                <Textarea
                  aria-label="직접 입력 프롬프트"
                  placeholder="예: 핵심 주장만 세 줄로 정리해줘"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                />
              )}
              <div className="flex flex-wrap gap-2">
                <Button className="max-sm:flex-1" onClick={() => openLlm("chatgpt")}>
                  ChatGPT로 열기
                </Button>
                <Button className="max-sm:flex-1" onClick={() => openLlm("claude")}>
                  Claude로 열기
                </Button>
              </div>
              <p
                role="status"
                className={
                  status?.notice
                    ? "rounded-lg bg-muted px-3 py-2.5 text-sm"
                    : "min-h-5 text-sm text-muted-foreground"
                }
              >
                {status?.text}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <MarkdownView>{result.markdown}</MarkdownView>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
