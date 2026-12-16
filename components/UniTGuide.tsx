
"use client";

import Link from "next/link";
import { useState } from "react";
import { dismissOnboarding } from "../services/onboardingService";
import { useOnboarding } from "../hooks/useOnboarding";
export default function UniTGuide() {
  const {
    uid,
    dismissed,
    loading,
    error,
    progress,
    missions,
    currentMission,
    currentMissionIndex,
    completedCount,
    totalCount,
    allCompleted,
    profileRequirements,
  } = useOnboarding();

  const [showPostOptions, setShowPostOptions] = useState(false);

  const [isDismissing, setIsDismissing] = useState(false);
  const [dismissError, setDismissError] = useState("");
  async function closeGuide() {
    if (!uid || !allCompleted || isDismissing) return;
    setIsDismissing(true);
    setDismissError("");
    try { await dismissOnboarding(uid); }
    catch (err) { console.error(err); setDismissError("非表示にできませんでした。再度お試しください。"); }
    finally { setIsDismissing(false); }
  }
  if (!loading && allCompleted && dismissed) return null;
  if (loading) {
    return (
      <section className="animate-pulse rounded-2xl border border-unit-border bg-white p-4">
        <div className="mb-3 h-4 w-2/3 rounded bg-primary-light" />
        <div className="h-2 rounded-full bg-background" />
        <div className="mt-4 h-16 rounded-xl bg-background" />
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-unit-border bg-white">

      {/* ヘッダー */}
      <div className="bg-[#FFF1D5] p-4">

        <div className="flex items-center justify-between gap-2">

          <p className="text-[9px] font-bold tracking-widest text-[#9A4B17]">
            UniT START GUIDE
          </p>

          <span className="shrink-0 text-[10px] font-bold text-[#79501C]">
            {completedCount} / {totalCount} CLEAR
          </span>
          {allCompleted && (
            <button type="button" onClick={closeGuide} disabled={isDismissing}
              aria-label="スタートガイドを閉じる" title="スタートガイドを閉じる"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#79501C] hover:bg-white/60 disabled:opacity-50">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          )}
        </div>

        <h2 className="mt-2 text-base font-black">
          はじめてミッション
        </h2>

        {/* 進捗バー */}
        <div className="mt-3 flex gap-1.5">
          {missions.map((mission, index) => (
            <div
              key={mission.id}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                progress[mission.id]
                  ? "bg-unit-teal"
                  : index === currentMissionIndex
                    ? "bg-unit-orange"
                    : "bg-[#EADBC1]"
              }`}
            />
          ))}
        </div>

      </div>

      <div className="space-y-4 p-4">

        {dismissError && <p role="alert" className="text-xs text-red-600">{dismissError}</p>}
        {error && (
          <p
            role="alert"
            className="text-xs text-red-600"
          >
            {error}
          </p>
        )}

        {/* 現在のミッション */}
        {currentMission && (
          <>
            <div>
              <p className="mb-1 text-[10px] font-black tracking-widest text-[#B94B00]">
                MISSION{" "}
                {String(
                  currentMissionIndex + 1
                ).padStart(2, "0")}
              </p>

              <h3 className="text-base font-black leading-relaxed">
                {currentMission.title}
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-unit-muted">
                {currentMission.description}
              </p>
            </div>

            {/* プロフィール登録状況 */}
            {currentMission.id === "profileCompleted" && (
              <div className="space-y-2.5 rounded-xl bg-background p-3">

                {profileRequirements.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        item.completed
                          ? "bg-secondary-light text-[#356B6E]"
                          : "border border-unit-border bg-white text-unit-muted"
                      }`}
                    >
                      {item.completed ? "✓" : ""}
                    </span>

                    <span className="flex-1 text-xs font-medium">
                      {item.label}
                    </span>

                    <span
                      className={`text-[10px] ${
                        item.completed
                          ? "font-bold text-[#356B6E]"
                          : "text-unit-muted"
                      }`}
                    >
                      {item.completed
                        ? "設定済み"
                        : "未設定"}
                    </span>
                  </div>
                ))}

              </div>
            )}

            
{currentMission.id === "searchUsed" ? (
  <button
    type="button"
    onClick={() => window.dispatchEvent(new Event("unit:open-search"))}
    className="flex w-full items-center justify-center gap-2 rounded-xl bg-unit-orange px-3 py-3 text-center text-xs font-bold transition hover:bg-unit-deep-orange"
  >
    {currentMission.buttonLabel}

<span aria-hidden="true">→</span>
  </button>
) : currentMission.id === "projectViewed" || currentMission.id === "workViewed" ? (
  <button type="button"
    onClick={() => window.dispatchEvent(new CustomEvent("unit:guide-timeline", {
      detail: currentMission.id === "workViewed" ? "works" : "posts",
    }))}
    className="flex w-full items-center justify-center gap-2 rounded-xl bg-unit-orange px-3 py-3 text-xs font-bold transition hover:bg-unit-deep-orange">
    {currentMission.buttonLabel} <span aria-hidden="true">→</span>
  </button>
) : currentMission.id === "firstPost" ? (
  <div className="space-y-2">
    <button type="button" aria-expanded={showPostOptions}
      onClick={() => setShowPostOptions((prev) => !prev)}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-unit-orange px-3 py-3 text-xs font-bold transition hover:bg-unit-deep-orange">
      {currentMission.buttonLabel} <svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  strokeWidth="1.8"
  strokeLinecap="round"
  strokeLinejoin="round"
  className={`h-3 w-3 transition-transform ${
    showPostOptions ? "rotate-180" : ""
  }`}
  aria-hidden="true"
>
  <path d="m6 9 6 6 6-6" />
</svg>
    </button>
    {showPostOptions && (
      <div className="space-y-2">
        <Link href="/posts/new" className="block rounded-xl border border-unit-border bg-primary-light p-3 hover:border-unit-orange">
          <span className="block text-xs font-bold">メンバー募集を投稿 →</span>
          <span className="mt-1 block text-[10px] text-unit-muted">「つくりたい」を仲間につなげよう</span>
        </Link>
        <Link href="/works/new" className="block rounded-xl border border-unit-border bg-secondary-light p-3 hover:border-unit-teal">
          <span className="block text-xs font-bold">作品を投稿 →</span>
          <span className="mt-1 block text-[10px] text-unit-muted">君の「つくった」をみんなに届けよう</span>
        </Link>
        <p className="text-center text-[10px] text-unit-muted">どちらか1つを投稿すればクリア！</p>
      </div>
    )}
  </div>
) : (
  <Link
    href={currentMission.href}
    className="flex items-center justify-center gap-2 rounded-xl bg-unit-orange px-3 py-3 text-center text-xs font-bold transition hover:bg-unit-deep-orange"
  >
    {currentMission.buttonLabel}
    <span aria-hidden="true">→</span>
  </Link>
)}

          </>
        )}

        {/* 全ミッション達成 */}
        {allCompleted && (
          <div className="rounded-xl bg-secondary-light p-4 text-center">

            <p className="text-3xl">🏆</p>

            <p className="mt-2 text-xs font-black tracking-widest text-[#356B6E]">
              ALL MISSIONS CLEAR!
            </p>

            <h3 className="mt-2 text-lg font-black">
              おめでとう！
            </h3>

            <p className="mt-2 text-xs leading-relaxed">
              これで君もUniTの仲間だね！
              たくさんの「つくりたい」を
              形にしていこう！
            </p>

          </div>
        )}

        {/* ミッション一覧 */}
        <details className="group">

          <summary className="flex cursor-pointer list-none items-center justify-center gap-2 text-xs font-medium text-unit-muted [&::-webkit-details-marker]:hidden">

            ミッション一覧

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3 w-3 transition-transform group-open:rotate-180"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>

          </summary>

          <div className="mt-4 space-y-3 border-t border-unit-border pt-4">

            {missions.map((mission, index) => {
              const completed =
                progress[mission.id] === true;

              const isCurrent =
                index === currentMissionIndex;

              return (
                <div
                  key={mission.id}
                  className="flex items-center gap-2"
                >

                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      completed
                        ? "bg-secondary-light text-[#356B6E]"
                        : isCurrent
                          ? "bg-primary-light text-[#B94B00]"
                          : "bg-background text-unit-muted"
                    }`}
                  >
                    {completed
                      ? "✓"
                      : String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">

                    <p className="text-[9px] font-bold text-unit-muted">
                      MISSION{" "}
                      {String(index + 1).padStart(2, "0")}
                    </p>

                    <p className="mt-0.5 text-[11px] font-bold leading-relaxed">
                      {mission.title}
                    </p>

                  </div>

                  {completed && (
                    <span className="text-[9px] font-black text-[#356B6E]">
                      CLEAR
                    </span>
                  )}

                  {!completed && isCurrent && (
                    <span className="text-[9px] font-bold text-[#B94B00]">
                      挑戦中
                    </span>
                  )}

                </div>
              );
            })}

          </div>

        </details>

      </div>

    </section>
  );
}
