import Link from "next/link";

import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export async function SiteHeader() {
  const supabase = await createClient();
  // 서버에서 검증한 신원으로만 로그인 여부를 판단한다.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);

  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 pt-6 sm:px-6">
      <Link href="/" className="font-heading text-lg font-bold tracking-tight">
        FeedMe
        <span className="ml-2 text-sm font-normal text-muted-foreground">
          URL → Markdown
        </span>
      </Link>
      <nav className="flex items-center gap-2">
        {isSignedIn ? (
          <>
            <Link
              href="/settings"
              className={buttonVariants({ variant: "ghost" })}
            >
              설정
            </Link>
            <SignOutButton />
          </>
        ) : (
          <Link
            href="/auth/login"
            className={buttonVariants({ variant: "outline" })}
          >
            로그인
          </Link>
        )}
        <ThemeToggle />
      </nav>
    </header>
  );
}
