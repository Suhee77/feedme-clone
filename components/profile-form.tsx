"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export function ProfileForm({
  email,
  displayName,
}: {
  email: string;
  displayName: string;
}) {
  const [name, setName] = useState(displayName);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);
    setError(null);

    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setError("로그인이 필요합니다.");
      setIsSaving(false);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({ display_name: name.trim() || null })
      .eq("id", userData.user.id)
      .select("id");

    if (error) {
      setError(error.message);
    } else if (data.length === 0) {
      setError("프로필을 저장하지 못했습니다.");
    } else {
      setMessage("저장했습니다.");
      router.refresh();
    }
    setIsSaving(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-medium text-lg tracking-normal">
          프로필
        </CardTitle>
        <CardDescription>표시 이름만 바꿀 수 있습니다.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="grid gap-2">
            <Label htmlFor="profile-email">이메일</Label>
            <Input id="profile-email" type="email" value={email} readOnly />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="display-name">표시 이름</Label>
            <Input
              id="display-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {message && <p className="text-sm text-muted-foreground">{message}</p>}
          <Button type="submit" disabled={isSaving} className="w-fit">
            {isSaving ? "저장하는 중..." : "저장"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
