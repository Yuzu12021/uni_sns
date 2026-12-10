
import Link from "next/link";
import UserMenu from "./UserMenu";

export default function Header() {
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

          {/* PC版のみマイページを表示 */}
          <Link
            href="/mypage"
            className="hidden items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition hover:bg-primary-light md:flex"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </svg>

            マイページ
          </Link>

          {/* アカウント・ログアウト */}
          <div className="md:border-l md:border-unit-border md:pl-5">
            <UserMenu />
          </div>

        </nav>
      </div>
    </header>
  );
}
