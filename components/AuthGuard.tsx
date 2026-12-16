"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthUser } from "../hooks/useAuthUser";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { loading, isAllowedUser, user } = useAuthUser();

  useEffect(() => {
    if (loading) return;

    if (!user || !isAllowedUser) {
      router.replace("/login");
    }
  }, [loading, user, isAllowedUser, router]);

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background text-unit-muted text-sm">
        <p>ログイン状態を確認中...</p>
      </main>
    );
  }

  if (!user || !isAllowedUser) {
    return null;
  }

  return <>{children}</>;
}