
"use client";

import { useEffect, useState } from "react";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useAuthUser } from "../hooks/useAuthUser";
import { completeMission } from "../services/onboardingService";
import Link from "next/link";
import SearchFilterSection from "./SearchFilterSection";

type IconName =
  | "home"
  | "recruitment"
  | "search"
  | "plus"
  | "works"
  | "user"
  | "close";

function NavIcon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      {name === "home" && (
        <>
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9v12h14V9" />
          <path d="M9 21v-7h6v7" />
        </>
      )}

      {name === "recruitment" && (
        <>
          <circle cx="9" cy="7" r="3" />
          <path d="M3 20v-3a6 6 0 0 1 12 0v3" />
          <path d="M16 4a3 3 0 0 1 0 6" />
          <path d="M18 14a5 5 0 0 1 3 5v1" />
        </>
      )}

      {name === "search" && (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </>
      )}

      {name === "plus" && (
        <path d="M12 5v14M5 12h14" />
      )}

      {name === "works" && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="m3 17 6-6 4 4 3-3 5 5" />
        </>
      )}

      {name === "user" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
        </>
      )}

      {name === "close" && (
        <path d="M6 6l12 12M18 6 6 18" />
      )}
    </svg>
  );
}

export default function FloatingNav() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { uid, isAllowedUser } = useAuthUser();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPostMenuOpen, setIsPostMenuOpen] = useState(false);

  const [keyword, setKeyword] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [sortType, setSortType] = useState("new");

  const isWorks =
    (pathname === "/" &&
      searchParams.get("tab") === "works") ||
    pathname.startsWith("/works/");

  const isRecruitment =
    (pathname === "/" && !isWorks) ||
    pathname.startsWith("/posts/");

  const isMyPage = pathname.startsWith("/mypage");

  function openSearch() {
    setIsPostMenuOpen(false);

    setKeyword(searchParams.get("keyword") ?? "");
    setSelectedRole(searchParams.get("role") ?? "");
    setSortType(searchParams.get("sort") ?? "new");

    setIsSearchOpen(true);
  }

useEffect(() => {
  function handleOpenSearch() {
    setIsPostMenuOpen(false);

    setKeyword(searchParams.get("keyword") ?? "");
    setSelectedRole(searchParams.get("role") ?? "");
    setSortType(searchParams.get("sort") ?? "new");

    setIsSearchOpen(true);
  }

  window.addEventListener(
    "unit:open-search",
    handleOpenSearch
  );

  return () => {
    window.removeEventListener(
      "unit:open-search",
      handleOpenSearch
    );
  };
}, [searchParams]);

  function togglePostMenu() {
    setIsSearchOpen(false);
    setIsPostMenuOpen((prev) => !prev);
  }

  useEffect(() => {
    if (!isSearchOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen && !isPostMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsSearchOpen(false);
        setIsPostMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSearchOpen, isPostMenuOpen]);

  function applySearch() {
  const params = new URLSearchParams();

  if (keyword.trim()) {
    params.set("keyword", keyword.trim());
  }

  if (selectedRole) {
    params.set("role", selectedRole);
  }

  if (sortType !== "new") {
    params.set("sort", sortType);
  }

  // MISSION 02：検索・絞り込みを実行
  const hasSearchCondition =
    Boolean(keyword.trim()) ||
    Boolean(selectedRole) ||
    sortType !== "new";

  if (uid && isAllowedUser && hasSearchCondition) {
    void completeMission(uid, "searchUsed").catch((error) => {
      console.error(
        "検索ミッションの保存に失敗しました:",
        error
      );
    });
  }

  setIsSearchOpen(false);

  const query = params.toString();
  router.push(query ? `/?${query}` : "/");
}

  useEffect(() => {
    setIsSearchOpen(false);
    setIsPostMenuOpen(false);
  }, [pathname, searchParams]);

  const mobileItem =
    "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-bold transition";

  const desktopItem =
    "flex h-14 w-14 items-center justify-center rounded-full border border-unit-border bg-white text-foreground shadow-lg transition hover:-translate-y-1 hover:bg-primary-light";

  const activeColor = "text-[#B94B00]";
  const inactiveColor = "text-unit-muted";

  return (
    <>
      {/* 投稿メニューの背景 */}
      {isPostMenuOpen && (
        <button
          type="button"
          aria-label="投稿メニューを閉じる"
          onClick={() => setIsPostMenuOpen(false)}
          className="fixed inset-0 z-[55] cursor-default bg-black/15"
        />
      )}

      {/* 投稿メニュー */}
      {isPostMenuOpen && (
        <div
          id="post-menu"
          className="fixed bottom-[calc(90px+env(safe-area-inset-bottom))] left-4 right-4 z-[65] rounded-2xl border border-unit-border bg-white p-3 shadow-xl md:bottom-24 md:left-auto md:right-6 md:w-64"
        >
          <p className="px-3 pb-2 pt-1 text-xs font-bold text-unit-muted">
            新規投稿
          </p>

          <Link
            href="/posts/new"
            onClick={() => setIsPostMenuOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-4 text-sm font-bold transition hover:bg-primary-light"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-[#B94B00]">
              <NavIcon name="recruitment" />
            </span>

            メンバー募集を投稿
          </Link>

          <Link
            href="/works/new"
            onClick={() => setIsPostMenuOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-4 text-sm font-bold transition hover:bg-secondary-light"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-light text-[#356B6E]">
              <NavIcon name="works" />
            </span>

            作品を投稿
          </Link>
        </div>
      )}

      {/* PC用フローティングナビ */}
      <nav
        aria-label="PC用主要ナビゲーション"
        className={`fixed bottom-6 right-6 z-[60] hidden flex-col items-end gap-3 ${
          pathname === "/" ? "md:flex lg:hidden" : "md:flex"
        }`}
      >
        <Link
          href="/"
          aria-label="ホーム"
          title="ホーム"
          className={desktopItem}
        >
          <NavIcon name="home" />
        </Link>

        <button
          type="button"
          onClick={openSearch}
          aria-label="検索"
          title="検索"
          className={desktopItem}
        >
          <NavIcon name="search" />
        </button>

        <button
          type="button"
          onClick={togglePostMenu}
          aria-label="投稿メニュー"
          aria-expanded={isPostMenuOpen}
          title="投稿する"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-unit-orange text-foreground shadow-lg transition hover:-translate-y-1 hover:bg-unit-deep-orange"
        >
          <NavIcon name={isPostMenuOpen ? "close" : "plus"} />
        </button>
      </nav>

      {/* スマホ用下部固定ナビ */}
      <nav
        aria-label="スマホ用主要ナビゲーション"
        className="fixed inset-x-0 bottom-0 z-[60] border-t border-unit-border bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(56,46,39,0.06)] backdrop-blur-md md:hidden"
      >
        <div className="mx-auto flex h-[72px] max-w-lg items-center justify-between">

          {/* 1. 検索 */}
          <button
            type="button"
            onClick={openSearch}
            className={`${mobileItem} ${
              isSearchOpen ? activeColor : inactiveColor
            }`}
          >
            <NavIcon name="search" />
            検索
          </button>

          {/* 2. 募集 */}
          <Link
            href="/"
            aria-current={isRecruitment ? "page" : undefined}
            className={`${mobileItem} ${
              isRecruitment ? activeColor : inactiveColor
            }`}
          >
            <NavIcon name="recruitment" />
            募集
          </Link>

          {/* 3. 投稿 */}
          <button
            type="button"
            onClick={togglePostMenu}
            aria-expanded={isPostMenuOpen}
            className={`${mobileItem} text-foreground`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-unit-orange">
              <NavIcon
                name={isPostMenuOpen ? "close" : "plus"}
              />
            </span>
            投稿
          </button>

          {/* 4. 作品 */}
          <Link
            href="/?tab=works"
            aria-current={isWorks ? "page" : undefined}
            className={`${mobileItem} ${
              isWorks ? activeColor : inactiveColor
            }`}
          >
            <NavIcon name="works" />
            作品
          </Link>

          {/* 5. マイページ */}
          <Link
            href="/mypage"
            aria-current={isMyPage ? "page" : undefined}
            className={`${mobileItem} ${
              isMyPage ? activeColor : inactiveColor
            }`}
          >
            <NavIcon name="user" />
            マイページ
          </Link>

        </div>
      </nav>

      {/* 全画面検索 */}
      {isSearchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="search-title"
          className="fixed inset-0 z-[100] overflow-y-auto bg-background text-foreground"
        >
          <div className="mx-auto min-h-screen max-w-4xl px-5 pb-12 pt-8">

            <div className="mb-8 flex items-center justify-between gap-4">
              <div>
                <p className="mb-1 text-xs font-bold tracking-widest text-[#B94B00]">
                  DISCOVER
                </p>

                <h2
                  id="search-title"
                  className="text-2xl font-black"
                >
                  募集を検索
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="検索画面を閉じる"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-unit-border bg-white hover:bg-primary-light"
              >
                <NavIcon name="close" />
              </button>
            </div>

            <div className="rounded-2xl border border-unit-border bg-white p-4 md:p-8">
              <SearchFilterSection
                keyword={keyword}
                setKeyword={setKeyword}
                selectedRole={selectedRole}
                setSelectedRole={setSelectedRole}
                sortType={sortType}
                setSortType={setSortType}
              />

              <button
                type="button"
                onClick={applySearch}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-unit-orange px-5 py-4 font-bold text-foreground transition hover:bg-unit-deep-orange"
              >
                <NavIcon name="search" />
                この条件で募集を見る
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
