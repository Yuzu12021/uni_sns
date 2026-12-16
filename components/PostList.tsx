
"use client";

import { useEffect, useState } from "react";
import PostCard from "./PostCard";
import { Post } from "../types/post";
import { getPosts } from "../services/postService";
import { isPostClosed } from "../utils/postStatus";

type StatusFilter = "all" | "open" | "closed";

type PostListProps = {
  keyword: string;
  selectedRole: string;
  sortType: string;
};

export default function PostList({
  keyword,
  selectedRole,
  sortType,
}: PostListProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("open");

  useEffect(() => {
    let isActive = true;

    async function fetchPosts() {
      try {
        setIsLoading(true);
        setError("");

        const postData = await getPosts();

        if (isActive) {
          setPosts(postData);
        }
      } catch (error) {
        console.error("募集の取得に失敗しました:", error);

        if (isActive) {
          setError("募集一覧を取得できませんでした。");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    fetchPosts();

    return () => {
      isActive = false;
    };
  }, []);

  const filteredPosts = posts
    .filter((post) => {
      const keywordMatch =
        post.title.includes(keyword) ||
        post.genre.includes(keyword);

      const roleMatch =
        !selectedRole || post.roles.includes(selectedRole);

      const closed = isPostClosed(post);

      const statusMatch =
        statusFilter === "all" ||
        (statusFilter === "open" && !closed) ||
        (statusFilter === "closed" && closed);

      return keywordMatch && roleMatch && statusMatch;
    })
    .sort((a, b) => {
      if (sortType === "deadline") {
        return a.deadline.localeCompare(b.deadline);
      }

      return 0;
    });

  const tabs: {
    value: StatusFilter;
    label: string;
  }[] = [
    { value: "all", label: "すべて" },
    { value: "open", label: "募集中" },
    { value: "closed", label: "募集終了" },
  ];

  return (
    <section id="posts">

      {/* セクションタイトル */}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">

        <div>
          <p className="mb-1 text-[10px] font-bold tracking-widest text-[#B94B00]">
            FIND YOUR TEAM
          </p>

          <h2 className="text-xl font-black">
            メンバー募集
          </h2>
        </div>

        {!isLoading && !error && (
          <span className="text-xs font-bold text-unit-muted">
            {filteredPosts.length}件の募集
          </span>
        )}

      </div>

      {/* 募集状態 */}
      <div
        role="group"
        aria-label="募集状態で絞り込む"
        className="mb-3 flex flex-wrap gap-2"
      >
        {tabs.map((tab) => {
          const isActive = statusFilter === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              aria-pressed={isActive}
              className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
                isActive
                  ? "border-unit-orange bg-unit-orange text-foreground"
                  : "border-unit-border bg-white text-unit-muted hover:bg-primary-light"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 読み込み・募集一覧 */}
      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl border border-unit-border bg-white p-5"
            >
              <div className="mb-4 h-24 rounded-xl bg-background" />
              <div className="mb-3 h-3 w-2/3 rounded bg-background" />
              <div className="mb-3 h-4 w-full rounded bg-background" />
              <div className="h-3 w-1/2 rounded bg-background" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"
        >
          {error}
        </div>
      ) : filteredPosts.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              id={post.id}
              title={post.title}
              description={post.description}
              summary={post.summary}
              imageUrls={post.imageUrls}
              thumbnailUrl={post.thumbnailUrl}
              genre={post.genre}
              tools={post.tools}
              roles={post.roles}
              neededCount={post.neededCount}
              deadline={post.deadline}
              status={post.status}
              ownerId={post.ownerId}
              ownerEmail={post.ownerEmail}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-unit-border bg-white px-6 py-14 text-center">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-2xl text-[#B94B00]">
            ✦
          </div>

          <p className="font-bold">
            条件に合う募集はありません
          </p>

          <p className="mt-2 text-xs leading-relaxed text-unit-muted">
            検索条件や表示する募集の種類を
            <br />
            変更してみてください。
          </p>

        </div>
      )}

    </section>
  );
}
