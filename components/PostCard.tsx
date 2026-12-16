
"use client";

import { useState } from "react";
import { useAuthUser } from "../hooks/useAuthUser";
import { closePost, deletePost } from "../services/postService";
import PostOwnerMenu from "./PostOwnerMenu";
import Link from "next/link";
import RoleBadge from "./RoleBadge";
import PostAuthor from "./PostAuthor";
import { postOverview, recruitmentImages } from "../utils/postPreview";
import { parseTags } from "../utils/tagUtils";
import { isPostClosed } from "../utils/postStatus";

type PostCardProps = {
  id: string;
  title: string;
  description?: string;
  summary?: string;
  imageUrls?: string[];
  thumbnailUrl?: string;
  genre: string;
  tools?: string;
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
  description = "",
  summary,
  imageUrls,
  thumbnailUrl = "",
  genre,
  tools = "",
  roles,
  neededCount,
  deadline,
  status,
  ownerId,
  ownerEmail,
  applicationCount = 0,
}: PostCardProps) {
  const {uid,isAllowedUser}=useAuthUser();
  const isOwner=Boolean(uid && isAllowedUser && uid===ownerId);
  const [closedLocally,setClosedLocally]=useState(false);
  const [deleted,setDeleted]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const isClosed = closedLocally || isPostClosed({
    status,
    deadline,
  });

  async function manage(action:"close"|"delete") {
    if(!isOwner||busy||(action==="close"&&isClosed))return;
    if(!window.confirm(action==="close"?"募集を終了しますか？":"この投稿を削除しますか？"))return;
    setBusy(true);setError("");
    try {if(action==="close"){await closePost(id,"manual");setClosedLocally(true);}else{await deletePost(id);setDeleted(true);}}
    catch(e){console.error(e);setError("投稿の更新に失敗しました。再度お試しください。");}finally{setBusy(false);}
  }
  if(deleted)return null;
  const overview = summary?.trim() || postOverview(description);
  const thumbnail = recruitmentImages(description, imageUrls).includes(thumbnailUrl) ? thumbnailUrl : "";
  const tags = parseTags([genre, tools]);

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

      <div className="flex flex-1 flex-col p-3 sm:p-4">

        <div className="mb-2 flex items-center justify-between gap-2 border-b border-unit-border pb-2"><div className="min-w-0 flex-1"><PostAuthor ownerId={ownerId} ownerEmail={ownerEmail}/></div>{isOwner&&<PostOwnerMenu id={id} closed={isClosed} busy={busy} onClosePost={()=>void manage("close")} onDeletePost={()=>void manage("delete")}/>}</div>{error&&<p role="alert" className="mb-2 text-xs text-red-700">{error}</p>}
        {/* 募集状態・応募件数 */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">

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
        {tags.length > 0 && <div className="mb-2 flex flex-wrap gap-1.5">{tags.map(tag => <span key={tag} className="break-all text-xs text-[#356B6E]">#{tag}</span>)}</div>}

        {/* 募集タイトル */}
        <Link
          href={`/posts/${id}`}
          className="group mb-3 block"
        >
          <h3 className="break-words text-base font-bold leading-relaxed tracking-tight transition group-hover:text-[#B94B00]">
            {title}
          </h3>
        </Link>

        {thumbnail && <Link href={`/posts/${id}`} className="mb-2 block overflow-hidden rounded-lg"><img src={thumbnail} alt="募集サムネイル" loading="lazy" className="aspect-video w-full object-cover"/></Link>}
        {overview && <p className="mb-3 line-clamp-3 break-words text-sm leading-relaxed text-foreground">{overview}</p>}
        {/* 募集職種 */}
        <div className="mb-3">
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
        <div className="mt-auto space-y-2 rounded-xl bg-background p-3">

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
        <div className="mt-2 flex items-center justify-between gap-2 border-t border-unit-border pt-2">

          <span className="text-xs font-bold text-[#B94B00]">詳細を見る</span>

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

    </article>
  );
}
