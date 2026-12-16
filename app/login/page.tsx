"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import LoginButton from "../../components/LoginButton";
import { useAuthUser } from "../../hooks/useAuthUser";

export default function LoginPage() {
  const router = useRouter();
  const { loading, user, isAllowedUser } = useAuthUser();

  useEffect(() => {
    if (!loading && user && isAllowedUser) {
      router.replace("/");
    }
  }, [loading, user, isAllowedUser, router]);

  if (loading || (user && isAllowedUser)) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background px-4 text-foreground">
        <div role="status" className="flex flex-col items-center gap-3">
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-unit-border border-t-unit-orange" aria-hidden="true" />
          <p className="text-sm text-unit-muted">ログイン状態を確認中...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-6 text-foreground">
      <section className="w-full max-w-sm space-y-5 rounded-2xl border border-unit-border bg-white p-5 sm:p-8">
        <div className="space-y-2 text-center">
          <h1 className="text-5xl font-black tracking-tighter text-unit-deep-orange">UniT</h1>
          <p className="text-[10px] font-bold tracking-widest text-unit-muted">UNIVERSITY CREATIVE NETWORK</p>
          <p className="text-xs font-medium">学内限定クリエイティブSNS</p>
        </div>
        <div className="h-1 rounded-full bg-unit-cream" aria-hidden="true" />
        <div className="space-y-2 text-center">
          <h2 className="text-lg font-bold">「つくりたい」をつなぐ。</h2>
          <p className="text-xs leading-relaxed text-unit-muted">制作仲間を見つけたり、作品を共有したり。<br />学内のクリエイティブなつながりを広げよう。</p>
        </div>
        <div className="space-y-3 border-t border-unit-border pt-4 text-center">
          {user && !isAllowedUser ? (
            <p role="alert" className="rounded-lg bg-primary-light p-3 text-xs text-[#B94B00]">学内アカウントでのみ利用できます。ログアウトして学内アカウントでログインしてください。</p>
          ) : (
            <p className="text-xs text-unit-muted">学内Googleアカウントでログイン</p>
          )}
          <div className="flex justify-center"><LoginButton /></div>
          <p className="text-[11px] text-unit-muted">@b.shobi-u.ac.jp のアカウントが必要です。</p>
        </div>
      </section>
    </main>
  );
}
