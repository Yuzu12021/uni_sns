"use client";


import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthUser } from "../hooks/useAuthUser";
import UserMenu from "./UserMenu";

export default function Header() {
  const pathname = usePathname();
  const { loading, user, isAllowedUser } = useAuthUser();

  if (pathname === "/login" || loading || !user || !isAllowedUser) return null;
  return (
    <header className="sticky top-0 z-50 border-b border-unit-border bg-white/95 text-foreground backdrop-blur-md">

      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 md:h-20 md:px-8">

        {/* ロゴ */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-4"
        >
          <span className="text-4xl font-black tracking-tighter text-unit-deep-orange">
            UniT
          </span>

          <div className="hidden border-l border-unit-border pl-4 lg:block">
            <p className="text-[10px] font-bold tracking-widest text-unit-muted">
              UNIVERSITY CREATIVE NETWORK
            </p>

            <p className="mt-1 text-xs font-medium">
              学内限定クリエイティブSNS
            </p>
          </div>
        </Link>

        {/* ヘッダー右側 */}
        <nav className="flex items-center gap-3 md:gap-5">
          {/* アカウント・ログアウト */}
          <div className="md:border-l md:border-unit-border md:pl-5">
            <UserMenu />
          </div>

        </nav>
      </div>
    </header>
  );
}
