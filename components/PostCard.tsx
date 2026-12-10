
"use client";

import { useState } from "react";
import Link from "next/link";
import RoleBadge from "./RoleBadge";
import PostAuthor from "./PostAuthor";
import ProfilePopover from "./ProfilePopover";
import { UserProfile } from "../types/user";
import { isPostClosed } from "../utils/postStatus";

type PostCardProps = {
  id: string;
  title: string;
  genre: string;
  roles: string[];
  neededCount: string;
  deadline: string;
  status: "募集中" | "応募終了";
  ownerId: string;
  ownerEmail: string;
  applicationCount?: number;
};

export default function PostCard({
  id,
  title,
  genre,
  roles,
  neededCount,
  deadline,
  status,
  ownerId,
  ownerEmail,
  applicationCount = 0,
}: PostCardProps) {
  const isClosed = isPostClosed({
    status,
    deadline,
  });

  const [selectedProfile, setSelectedProfile] =
    useState<UserProfile | null>(null);

  // 募集職種に応じたアクセントカラー
  const accentColor = roles.includes("プログラマ")
    ? "bg-unit-teal"
    : roles.includes("グラフィッカー")
    ? "bg-unit-orange"
    : roles.includes("サウンド")
    ? "bg-unit-yellow"
    : roles.includes("企画")
    ? "bg-unit-cream"
    : "bg-unit-teal";

  return (
    <article
      className={`relative flex h-full min-w-0 flex-col rounded-2xl border border-unit-border bg-white text-foreground shadow-[0_2px_8px_rgba(56,46,39,0.04)] transition hover:border-unit-orange/50 hover:shadow-md ${
        isClosed ? "bg-stone-50" : ""
      }`}
    >
      {/* 上部アクセントライン */}
      <div
        aria-hidden="true"
        className={`h-1.5 shrink-0 rounded-t-2xl ${
          isClosed ? "bg-stone-300" : accentColor
        }`}
      />

      <div className="flex flex-1 flex-col p-4 sm:p-5">

        {/* 募集状態・応募件数 */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${
              isClosed
                ? "bg-red-50 text-red-700"
                : "bg-primary-light text-[#B94B00]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isClosed
                  ? "bg-red-500"
                  : "bg-unit-deep-orange"
              }`}
            />

            {isClosed ? "応募終了" : "募集中"}
          </span>

          {applicationCount > 0 && (
            <span className="rounded-full bg-secondary-light px-3 py-1.5 text-[11px] font-bold text-[#356B6E]">
              応募 {applicationCount}件
            </span>
          )}

        </div>

        {/* ジャンル */}
        {genre && (
          <p className="mb-2 break-words text-xs font-medium text-unit-muted">
            #{genre}
          </p>
        )}

        {/* 募集タイトル */}
        <Link
          href={`/posts/${id}`}
          className="group mb-5 block"
        >
          <h3 className="break-words text-lg font-bold leading-relaxed tracking-tight transition group-hover:text-[#B94B00]">
            {title}
          </h3>
        </Link>

        {/* 募集職種 */}
        <div className="mb-5">
          <p className="mb-2 text-[11px] font-bold text-unit-muted">
            募集職種
          </p>

          <div className="flex flex-wrap gap-1.5">
            {roles.map((role) => (
              <RoleBadge key={role} role={role} />
            ))}

            {roles.length === 0 && (
              <span className="text-xs text-unit-muted">
                未設定
              </span>
            )}
          </div>
        </div>

        {/* 募集情報 */}
        <div className="mt-auto space-y-3 rounded-xl bg-background p-3">

          {/* 募集人数 */}
          <div className="flex items-center gap-2">

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0 text-unit-muted"
              aria-hidden="true"
            >
              <circle cx="9" cy="7" r="3" />
              <path d="M3 20v-3a6 6 0 0 1 12 0v3" />
              <path d="M16 4a3 3 0 0 1 0 6" />
              <path d="M18 14a5 5 0 0 1 3 5v1" />
            </svg>

            <span className="text-xs text-unit-muted">
              募集人数
            </span>

            <span className="ml-auto text-right text-xs font-bold">
              {neededCount || "未設定"}
            </span>

          </div>

          {/* 締切日 */}
          <div className="flex items-center gap-2">

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0 text-unit-muted"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
            </svg>

            <span className="text-xs text-unit-muted">
              締切日
            </span>

            <span className="ml-auto text-right text-xs font-bold">
              {deadline || "未設定"}
            </span>

          </div>
        </div>

        {/* 投稿者・詳細リンク */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-unit-border pt-4">

          <div className="min-w-0 flex-1">
            <PostAuthor
              ownerId={ownerId}
              ownerEmail={ownerEmail}
              onOpenProfile={setSelectedProfile}
            />
          </div>

          <Link
            href={`/posts/${id}`}
            aria-label={`${title}の詳細を見る`}
            title="詳細を見る"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-light text-[#B94B00] transition hover:bg-unit-cream"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M7 17 17 7M7 7h10v10" />
            </svg>
          </Link>

        </div>
      </div>

      {/* 投稿者プロフィール */}
      {selectedProfile && (
        <>
          <div
            className="absolute inset-0 z-40 rounded-2xl bg-black/35"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setSelectedProfile(null);
            }}
          />

          <div className="absolute left-1/2 top-1/2 z-50 w-80 max-w-[90%] -translate-x-1/2 -translate-y-1/2">
            <ProfilePopover
              profile={selectedProfile}
              onClose={() => setSelectedProfile(null)}
            />
          </div>
        </>
      )}

    </article>
  );
}
