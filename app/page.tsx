
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

import AuthGuard from "../components/AuthGuard";
import PostList from "../components/PostList";
import WorkCard from "../components/WorkCard";
import UniTGuide from "../components/UniTGuide";

import { getWorks } from "../services/workService";
import type { Work } from "../types/work";
import { useAuthUser } from "../hooks/useAuthUser";
import { completeMission } from "../services/onboardingService";

type TimelineType = "posts" | "works";

const roles = [
  { label: "すべて", value: "", icon: "✦" },
  { label: "プログラマ", value: "プログラマ", icon: "⌘" },
  { label: "グラフィッカー", value: "グラフィッカー", icon: "✎" },
  { label: "サウンド", value: "サウンド", icon: "♪" },
  { label: "企画", value: "企画", icon: "◇" },
  { label: "シナリオ", value: "シナリオ", icon: "▣" },
  { label: "その他", value: "その他", icon: "…" },
];

function HomeContent() {
  const { uid, isAllowedUser } = useAuthUser();
  const searchParams = useSearchParams();
  const router = useRouter();

  const keyword = searchParams.get("keyword") ?? "";
  const selectedRole = searchParams.get("role") ?? "";
  const sortType = searchParams.get("sort") ?? "new";

  const activeTab: TimelineType =
    searchParams.get("tab") === "works" ? "works" : "posts";

  const [guideTarget, setGuideTarget] = useState<TimelineType | null>(null);
  const [searchInput, setSearchInput] = useState(keyword);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [works, setWorks] = useState<Work[]>([]);
  const [isWorksLoading, setIsWorksLoading] = useState(false);
  const [worksError, setWorksError] = useState("");

  useEffect(() => {
    setSearchInput(keyword);
  }, [keyword]);

  useEffect(() => {
    if (activeTab !== "works") return;

    let isActive = true;

    async function fetchWorks() {
      try {
        setIsWorksLoading(true);
        setWorksError("");

        const data = await getWorks();

        if (isActive) {
          setWorks(data);
        }
      } catch (error) {
        console.error("作品の取得に失敗しました:", error);

        if (isActive) {
          setWorksError("作品一覧を取得できませんでした。");
        }
      } finally {
        if (isActive) {
          setIsWorksLoading(false);
        }
      }
    }

    fetchWorks();

    return () => {
      isActive = false;
    };
  }, [activeTab]);

  function navigate(params: URLSearchParams) {
    const query = params.toString();

    router.push(query ? `/?${query}` : "/", {
      scroll: false,
    });
  }

  function changeTab(tab: TimelineType) {
    const params = new URLSearchParams(searchParams.toString());

    if (tab === "works") {
      params.set("tab", "works");
    } else {
      params.delete("tab");
    }

    navigate(params);
  }

  // ガイドから一覧へ移動する。タブの反映後にスクロール。
  useEffect(() => {
    function handleGuideTimeline(event: Event) {
      const target = (event as CustomEvent<TimelineType>).detail;
      if (target !== "posts" && target !== "works") return;
      setGuideTarget(target);
      const params = new URLSearchParams(searchParams.toString());
      if (target === "works") params.set("tab", "works");
      else params.delete("tab");
      const query = params.toString();
      router.push(query ? `/?${query}` : "/", { scroll: false });
    }
    window.addEventListener("unit:guide-timeline", handleGuideTimeline);
    return () => window.removeEventListener("unit:guide-timeline", handleGuideTimeline);
  }, [router, searchParams]);

  useEffect(() => {
    if (!guideTarget || activeTab !== guideTarget) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("unit-timeline")?.scrollIntoView({
        behavior: "smooth", block: "start",
      });
      setGuideTarget(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [guideTarget, activeTab]);

  function updateFilter(key: string, value: string) {
  const params = new URLSearchParams(
    searchParams.toString()
  );

  if (!value || (key === "sort" && value === "new")) {
    params.delete(key);
  } else {
    params.set(key, value);
  }

  params.delete("tab");

  // MISSION 02：検索・絞り込みを実行
  const isSearchAction =
    (key === "keyword" && Boolean(value.trim())) ||
    (key === "role" && Boolean(value)) ||
    (key === "sort" && value !== "new");

  if (uid && isAllowedUser && isSearchAction) {
    void completeMission(uid, "searchUsed").catch((error) => {
      console.error(
        "検索ミッションの保存に失敗しました:",
        error
      );
    });
  }

  navigate(params);
}

  function resetFilters() {
    setSearchInput("");
    navigate(new URLSearchParams());
  }

  return (
    <AuthGuard>
      <main className="min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-[1600px] px-4 pb-28 pt-5 md:px-6 lg:pt-8 xl:px-8">

          <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_250px]">

            {/* 左サイドバー */}
            <aside className="hidden space-y-5 lg:sticky lg:top-28 lg:block">

              <div className="rounded-2xl border border-unit-border bg-white p-4">
                <p className="mb-3 text-xs font-bold tracking-widest text-unit-muted">
                  CREATE
                </p>

                <Link
                  href="/posts/new"
                  className="mb-2 flex items-center justify-center gap-2 rounded-xl bg-unit-orange px-3 py-3 text-sm font-bold transition hover:bg-unit-deep-orange"
                >
                  <span className="text-lg">＋</span>
                  メンバー募集
                </Link>

                <Link
                  href="/works/new"
                  className="flex items-center justify-center gap-2 rounded-xl border border-unit-border px-3 py-3 text-sm font-bold transition hover:bg-secondary-light"
                >
                  <span className="text-lg">＋</span>
                  作品を投稿
                </Link>
              </div>

              <div className="rounded-2xl border border-unit-border bg-white p-4">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-bold">
                    募集職種
                  </h2>

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs text-[#B94B00] hover:underline"
                  >
                    リセット
                  </button>
                </div>

                <div className="space-y-1">
                  {roles.map((role) => (
                    <button
                      key={role.label}
                      type="button"
                      aria-pressed={
                        activeTab === "posts" &&
                        selectedRole === role.value
                      }
                      onClick={() =>
                        updateFilter("role", role.value)
                      }
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition ${
                        activeTab === "posts" &&
                        selectedRole === role.value
                          ? "bg-primary-light font-bold text-[#B94B00]"
                          : "hover:bg-background"
                      }`}
                    >
                      <span className="w-5 text-center text-lg">
                        {role.icon}
                      </span>

                      {role.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-unit-border bg-white p-4">
                <h2 className="mb-3 text-sm font-bold">
                  並び替え
                </h2>

                <select
                  aria-label="募集の並び替え"
                  value={sortType}
                  onChange={(e) =>
                    updateFilter("sort", e.target.value)
                  }
                  className="w-full rounded-lg border border-unit-border bg-background px-3 py-3 text-sm outline-none focus:border-unit-orange"
                >
                  <option value="new">新着順</option>
                  <option value="deadline">
                    締切が近い順
                  </option>
                </select>
              </div>

              <p className="px-2 text-[11px] leading-relaxed text-unit-muted">
                UniT — University Creative Network
                <br />
                学内限定クリエイティブSNS
              </p>

            </aside>

            {/* メインコンテンツ */}
            <div className="min-w-0 space-y-3 md:space-y-5">

              
              
{/* コンセプトバナー */}
<section className="relative isolate hidden overflow-hidden rounded-2xl border border-unit-border bg-[#FFF1D5] md:block">
  {/* 背景装飾 */}
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
  >
    <div className="absolute -right-16 -top-20 h-36 w-36 rotate-12 rounded-[32px] bg-unit-teal sm:h-64 sm:w-64" />

    <div className="absolute -bottom-16 -right-8 h-28 w-28 rounded-full bg-unit-yellow sm:-bottom-24 sm:right-0 sm:h-48 sm:w-48" />

    <div className="absolute -bottom-8 -right-10 h-20 w-20 rounded-full bg-unit-deep-orange sm:-right-12 sm:bottom-0 sm:h-32 sm:w-32" />

    <div className="absolute right-28 top-6 hidden h-5 w-5 rotate-45 bg-white/70 sm:block" />
  </div>

  {/* テキスト */}
  <div className="relative px-4 py-5 sm:max-w-[80%] sm:px-8 sm:py-8">

    <p className="mb-2 text-[10px] font-bold tracking-[0.15em] text-[#9A4B17]">
      WELCOME TO UniT
    </p>

    <h1 className="text-lg font-black leading-relaxed tracking-tight sm:text-3xl">
      学生の「つくりたい」を
      <br />
      つなぐ。
    </h1>

    <p className="mt-2 text-[11px] font-medium leading-relaxed sm:mt-3 sm:text-sm">
      <span className="hidden sm:inline">
        企画を見つける。仲間と出会う。
        <br />
      </span>
      ここから、新しい制作をはじめよう。
    </p>

  </div>
</section>
{/* スマホ・タブレット版ミッションガイド */}
<div className="xl:hidden">
  <UniTGuide />
</div>

{/* キーワード検索 */}
<div className="hidden space-y-2 md:block">

  <div className="flex items-stretch gap-2">

    <form
      onSubmit={(e) => {
        e.preventDefault();
        updateFilter("keyword", searchInput.trim());
      }}
      className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-unit-border bg-white p-1.5"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="ml-2 h-5 w-5 shrink-0 text-unit-muted"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>

      <input
  id="unit-keyword-search"
  aria-label="募集のキーワード検索"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        placeholder="企画名・ジャンルで検索"
        className="min-w-0 flex-1 bg-transparent px-1 py-2 text-xs outline-none sm:text-sm"
      />

      <button
        type="submit"
        className="shrink-0 rounded-lg bg-unit-orange px-3 py-2.5 text-xs font-bold transition hover:bg-unit-deep-orange sm:px-4 sm:text-sm"
      >
        検索
      </button>
    </form>

    {/* スマホ・タブレット用絞り込みボタン */}
    <button
      type="button"
      aria-label="絞り込み・並び替え"
      aria-expanded={isFilterOpen}
      onClick={() => setIsFilterOpen((prev) => !prev)}
      className={`relative flex w-12 shrink-0 items-center justify-center rounded-xl border transition lg:hidden ${
        isFilterOpen
          ? "border-unit-orange bg-primary-light text-[#B94B00]"
          : "border-unit-border bg-white"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M4 7h16M4 17h16" />
        <circle cx="9" cy="7" r="2.5" fill="white" />
        <circle cx="15" cy="17" r="2.5" fill="white" />
      </svg>

      {(selectedRole || sortType !== "new") && (
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-unit-deep-orange" />
      )}
    </button>

  </div>

  {/* 展開式の絞り込みパネル */}
  {isFilterOpen && (
    <div className="space-y-4 rounded-xl border border-unit-border bg-white p-4 lg:hidden">

      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold">
          募集職種
        </h3>

        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-medium text-[#B94B00]"
        >
          リセット
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {roles.map((role) => (
          <button
            key={role.label}
            type="button"
            aria-pressed={selectedRole === role.value}
            onClick={() => updateFilter("role", role.value)}
            className={`rounded-lg px-3 py-2 text-xs font-bold ${
              selectedRole === role.value
                ? "bg-primary-light text-[#B94B00]"
                : "bg-background"
            }`}
          >
            {role.label}
          </button>
        ))}
      </div>

      <div>
        <label
          htmlFor="mobile-sort"
          className="mb-2 block text-xs font-bold"
        >
          並び替え
        </label>

        <select
          id="mobile-sort"
          value={sortType}
          onChange={(e) =>
            updateFilter("sort", e.target.value)
          }
          className="w-full rounded-lg border border-unit-border bg-background px-3 py-3 text-sm"
        >
          <option value="new">新着順</option>
          <option value="deadline">締切が近い順</option>
        </select>
      </div>

      <button
        type="button"
        onClick={() => setIsFilterOpen(false)}
        className="w-full rounded-lg bg-unit-orange py-3 text-xs font-bold"
      >
        閉じる
      </button>

    </div>
  )}

</div>


{/* スマホ版：現在の検索条件 */}
{activeTab === "posts" &&
  (keyword || selectedRole || sortType !== "new") && (
    <div className="space-y-2 rounded-xl border border-unit-border bg-white p-3 md:hidden">

      <div className="flex items-center justify-between gap-2">

        <div className="flex items-center gap-2">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            className="h-4 w-4 text-[#B94B00]"
            aria-hidden="true"
          >
            <path d="M4 7h16M4 17h16" />
            <circle cx="9" cy="7" r="2.5" fill="white" />
            <circle cx="15" cy="17" r="2.5" fill="white" />
          </svg>

          <span className="text-xs font-bold">
            検索条件
          </span>

        </div>

        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-bold text-[#B94B00]"
        >
          リセット
        </button>

      </div>

      <div className="flex flex-wrap gap-1.5">

        {keyword && (
          <span className="max-w-full break-all rounded-md bg-primary-light px-2.5 py-1.5 text-[11px] font-bold text-[#B94B00]">
            {keyword}
          </span>
        )}

        {selectedRole && (
          <span className="rounded-md bg-secondary-light px-2.5 py-1.5 text-[11px] font-bold text-[#356B6E]">
            {selectedRole}
          </span>
        )}

        {sortType !== "new" && (
          <span className="rounded-md bg-background px-2.5 py-1.5 text-[11px] font-bold text-unit-muted">
            {sortType === "deadline"
              ? "締切が近い順"
              : sortType}
          </span>
        )}

      </div>
    </div>
  )}

              {/* タイムライン切り替え */}
              <div
  role="tablist"
  aria-label="タイムラインの種類"
  className="hidden md:grid grid-cols-2 gap-1 rounded-xl border border-unit-border bg-white p-1.5"
>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "posts"}
                  onClick={() => changeTab("posts")}
                  className={`rounded-lg px-3 py-3.5 text-sm font-bold transition ${
                    activeTab === "posts"
                      ? "bg-primary-light text-[#B94B00]"
                      : "text-unit-muted hover:bg-background"
                  }`}
                >
                  メンバー募集
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "works"}
                  onClick={() => changeTab("works")}
                  className={`rounded-lg px-3 py-3.5 text-sm font-bold transition ${
                    activeTab === "works"
                      ? "bg-secondary-light text-[#356B6E]"
                      : "text-unit-muted hover:bg-background"
                  }`}
                >
                  みんなの作品
                </button>
              </div>

              {/* タイムライン */}
              <div id="unit-timeline" className="scroll-mt-28">
              {activeTab === "posts" ? (
                <PostList
                  keyword={keyword}
                  selectedRole={selectedRole}
                  sortType={sortType}
                />
              ) : (
                <section>

                  <div className="mb-5">
                    <p className="mb-1 text-[10px] font-bold tracking-widest text-[#356B6E]">
                      CREATIVE WORKS
                    </p>

                    <h2 className="text-xl font-black">
                      みんなの作品
                    </h2>

                    <p className="mt-2 text-xs text-unit-muted">
                      学生が制作した作品を新しい順に表示します。
                    </p>
                  </div>

                  {isWorksLoading ? (
                    <p className="py-12 text-center text-sm text-unit-muted">
                      作品を読み込み中...
                    </p>
                  ) : worksError ? (
                    <div
                      role="alert"
                      className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700"
                    >
                      {worksError}
                    </div>
                  ) : works.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-unit-border bg-white p-10 text-center">

                      <p className="font-bold">
                        まだ作品が投稿されていません。
                      </p>

                      <p className="mt-2 text-sm text-unit-muted">
                        作品を投稿すると、ここに表示されます。
                      </p>

                      <Link
                        href="/works/new"
                        className="mt-5 inline-block rounded-xl bg-unit-orange px-5 py-3 text-sm font-bold"
                      >
                        作品を投稿する
                      </Link>

                    </div>
                  ) : (
                    <>
                      <p className="mb-4 text-xs font-bold text-unit-muted">
                        {works.length}件の作品
                      </p>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {works.map((work) => (
                          <WorkCard
                            key={work.id}
                            work={work}
                          />
                        ))}
                      </div>
                    </>
                  )}

                </section>
              )}

              </div>
            </div>

            {/* 右サイドバー */}
            <aside className="hidden space-y-5 xl:sticky xl:top-28 xl:block">

              {/* ショウルくんのミッションガイド */}
<UniTGuide />

              {/* UniTでできること */}
              <section className="rounded-2xl border border-unit-border bg-white p-4">

                <h2 className="mb-4 text-sm font-black">
                  UniTでできること
                </h2>

                <div className="space-y-4">
                  {[
                    {
                      number: "01",
                      title: "企画を投稿",
                      description: "つくりたいものを共有する",
                      color: "bg-primary-light",
                    },
                    {
                      number: "02",
                      title: "作品を投稿",
                      description: "自分の得意分野を伝える",
                      color: "bg-secondary-light",
                    },
                    {
                      number: "03",
                      title: "仲間と出会う",
                      description: "一緒に制作をはじめる",
                      color: "bg-[#FFF1D5]",
                    },
                  ].map((item) => (
                    <div
                      key={item.number}
                      className="flex items-center gap-3"
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black ${item.color}`}
                      >
                        {item.number}
                      </div>

                      <div>
                        <p className="text-xs font-bold">
                          {item.title}
                        </p>

                        <p className="mt-1 text-[10px] text-unit-muted">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

              </section>

            </aside>

          </div>
        </div>
      </main>
    </AuthGuard>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background" />
      }
    >
      <HomeContent />
    </Suspense>
  );
}
