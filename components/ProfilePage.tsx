
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import AuthGuard from "../components/AuthGuard";
import PublicProfileHeader from "../components/PublicProfileHeader";
import PostCard from "../components/PostCard";
import { getPostsByOwner } from "../services/postService";
import type { Post } from "../types/post";
import { isPostClosed } from "../utils/postStatus";
import WorkCard from "../components/WorkCard";

import { db } from "../lib/firebase";
import { useAuthUser } from "../hooks/useAuthUser";
import { getUserProfile } from "../services/userService";
import { getWorksByOwner } from "../services/workService";
import { createOffer } from "../services/offerService";

import type { UserProfile } from "../types/user";
import type { Work } from "../types/work";

type MyPost = {
  id: string;
  title: string;
};

export default function ProfilePage({userId}: {userId: string}) {

  const { uid: currentUserId, photoURL } = useAuthUser();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts,setPosts] = useState<Post[]>([]);
  const [tab,setTab] = useState<"posts"|"works">("posts");
  const [offerOpen,setOfferOpen] = useState(false);
  const [works, setWorks] = useState<Work[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // オファー送信用
  const [myPosts, setMyPosts] = useState<MyPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [offerError, setOfferError] = useState("");
  const [offerSuccess, setOfferSuccess] = useState("");

  useEffect(() => {
    let isActive = true;

    async function fetchUserData() {
      try {
        setIsLoading(true);
        setError("");
        setTab("posts");setOfferOpen(false);setOfferMessage("");setOfferError("");setOfferSuccess("");

        const [profileData, workData, postData] = await Promise.all([
          getUserProfile(userId),
          getWorksByOwner(userId),
          getPostsByOwner(userId),
        ]);

        if (!isActive) return;

        setProfile(profileData);
        setWorks(workData);
        setPosts(postData);
      } catch (err) {
        console.error(
          "公開プロフィールの取得に失敗しました:",
          err
        );

        if (isActive) {
          setError("プロフィールを取得できませんでした。");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    if (userId) {
      fetchUserData();
    }

    return () => {
      isActive = false;
    };
  }, [userId]);

  const isMyProfile = currentUserId === userId;

  // 自分の募集投稿を取得する
  useEffect(() => {
    if (!currentUserId || currentUserId === userId) {
      setMyPosts([]);
      setSelectedPostId("");
      return;
    }

    let isActive = true;

    async function fetchMyPosts() {
      try {
        setPostsLoading(true);

        const snapshot = await getDocs(
          query(
            collection(db, "posts"),
            where("ownerId", "==", currentUserId)
          )
        );

        if (!isActive) return;

        const posts = snapshot.docs.filter(item => !isPostClosed({status:item.data().status,deadline:item.data().deadline})).map((item) => ({
          id: item.id,
          title: String(item.data().title ?? "無題の募集"),
        }));

        setMyPosts(posts);
        setSelectedPostId((previous) =>
          posts.some((post) => post.id === previous)
            ? previous
            : posts[0]?.id ?? ""
        );
      } catch (err) {
        console.error("自分の募集投稿の取得に失敗:", err);

        if (isActive) {
          setOfferError("募集投稿を取得できませんでした。");
        }
      } finally {
        if (isActive) {
          setPostsLoading(false);
        }
      }
    }

    fetchMyPosts();

    return () => {
      isActive = false;
    };
  }, [currentUserId, userId]);

  async function handleSendOffer(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selectedPostId || !myPosts.some(p=>p.id===selectedPostId) || !currentUserId || isMyProfile) {
      setOfferError("送信する募集企画を選択してください。");
      return;
    }

    if (isSending) return;

    setIsSending(true);
    setOfferError("");
    setOfferSuccess("");

    try {
      await createOffer({
        postId: selectedPostId,
        recipientId: userId,
        message: offerMessage,
      });

      setOfferSuccess("オファーを送信しました！");
      setOfferMessage("");
    } catch (err) {
      setOfferError(
        err instanceof Error
          ? err.message
          : "オファーの送信に失敗しました。"
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <AuthGuard>
      <main className="mx-auto max-w-4xl px-3 pb-24 pt-3 text-foreground sm:px-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-unit-muted">‹ ホーム</Link>
          {isMyProfile && <span className="text-xs text-unit-muted">マイページ</span>}
        </div>
        {isLoading ? <p className="py-8 text-center text-sm text-unit-muted">プロフィールを読み込み中...</p> : error ? <p role="alert" className="text-red-600">{error}</p> : <>
          {profile ? <PublicProfileHeader key={userId} profile={profile} photoURL={isMyProfile?photoURL:undefined}/> : <p className="rounded-xl bg-white p-3 text-sm">プロフィール未設定</p>}
          {isMyProfile && <Link href="/mypage/edit" className="mt-3 flex min-h-11 w-full items-center justify-center rounded-xl border border-unit-border bg-white text-sm font-bold">プロフィールを編集</Link>}
          {!isMyProfile && currentUserId && <section className="mt-3 rounded-xl border border-unit-border bg-white p-3">
            <button type="button" aria-expanded={offerOpen} onClick={()=>setOfferOpen(v=>!v)} className="min-h-11 w-full rounded-lg border border-unit-teal text-sm font-bold text-[#356B6E]">{offerOpen?"オファーを閉じる":"オファーする"}</button>
            {offerOpen && <div>
                  {postsLoading ? (
                    <p className="mt-3 text-sm text-unit-muted">
                      募集投稿を読み込み中...
                    </p>
                  ) : myPosts.length === 0 ? (
                    <div className="mt-3 rounded-2xl bg-white p-3">
                      <p className="text-sm text-unit-muted">
                        オファーを送るには、先に募集投稿を作成してください。
                      </p>

                      <Link
                        href="/posts/new"
                        className="mt-3 inline-block text-sm font-bold text-[#356B6E] underline"
                      >
                        募集投稿を作成する
                      </Link>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSendOffer}
                      className="mt-3 space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="offer-post"
                          className="mb-2 block text-sm font-bold"
                        >
                          招待する募集企画
                        </label>

                        <select
                          id="offer-post"
                          value={selectedPostId}
                          onChange={(event) =>
                            setSelectedPostId(event.target.value)
                          }
                          className="w-full rounded-xl border border-unit-border bg-white px-3 py-2.5 text-base"
                          required
                        >
                          {myPosts.map((post) => (
                            <option key={post.id} value={post.id}>
                              {post.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="offer-message"
                          className="mb-2 block text-sm font-bold"
                        >
                          メッセージ（1000文字以内）
                        </label>

                        <textarea
                          id="offer-message"
                          value={offerMessage}
                          onChange={(event) =>
                            setOfferMessage(event.target.value)
                          }
                          maxLength={1000}
                          rows={4}
                          placeholder="一緒にゲームを制作しませんか？"
                          className="w-full rounded-xl border border-unit-border bg-white px-3 py-2.5 text-base"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSending || !selectedPostId}
                        className="rounded-xl bg-unit-teal px-6 py-3 font-bold text-foreground transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSending
                          ? "送信中..."
                          : "オファーを送信"}
                      </button>
                    </form>
                  )}

                  {offerError && (
                    <p
                      role="alert"
                      className="mt-4 text-sm font-bold text-red-600"
                    >
                      {offerError}
                    </p>
                  )}

                  {offerSuccess && (
                    <p
                      role="status"
                      className="mt-4 text-sm font-bold text-green-700"
                    >
                      {offerSuccess}
                    </p>
                  )}
            </div>}
          </section>}
          <div className="mt-3 grid grid-cols-2 rounded-t-xl border border-unit-border bg-white" role="group" aria-label="投稿の種類">
            <button type="button" aria-pressed={tab==="posts"} onClick={()=>setTab("posts")} className={`min-h-12 border-b-2 text-sm font-bold ${tab==="posts"?"border-unit-orange text-[#B94B00]":"border-transparent text-unit-muted"}`}>募集 {posts.length}</button>
            <button type="button" aria-pressed={tab==="works"} onClick={()=>setTab("works")} className={`min-h-12 border-b-2 text-sm font-bold ${tab==="works"?"border-unit-teal text-[#356B6E]":"border-transparent text-unit-muted"}`}>作品 {works.length}</button>
          </div>
          <section className="mt-3 grid gap-3 sm:grid-cols-2">
            {tab==="posts" ? posts.length ? posts.map(post=><PostCard key={post.id} {...post}/>) : <p className="p-4 text-sm text-unit-muted">まだ募集投稿がありません。</p> : works.length ? works.map(work=><WorkCard key={work.id} work={work}/>) : <p className="p-4 text-sm text-unit-muted">まだ作品投稿がありません。</p>}
          </section>
        </>}
      </main>
    </AuthGuard>
  );
}
