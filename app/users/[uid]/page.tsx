
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import AuthGuard from "../../../components/AuthGuard";
import FullProfile from "../../../components/FullProfile";
import WorkCard from "../../../components/WorkCard";

import { db } from "../../../lib/firebase";
import { useAuthUser } from "../../../hooks/useAuthUser";
import { getUserProfile } from "../../../services/userService";
import { getWorksByOwner } from "../../../services/workService";
import { createOffer } from "../../../services/offerService";

import type { UserProfile } from "../../../types/user";
import type { Work } from "../../../types/work";

type MyPost = {
  id: string;
  title: string;
};

export default function PublicUserPage() {
  const params = useParams<{ uid: string }>();
  const userId = params.uid;

  const { uid: currentUserId } = useAuthUser();

  const [profile, setProfile] = useState<UserProfile | null>(null);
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

        const [profileData, workData] = await Promise.all([
          getUserProfile(userId),
          getWorksByOwner(userId),
        ]);

        if (!isActive) return;

        setProfile(profileData);
        setWorks(workData);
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

        const posts = snapshot.docs.map((item) => ({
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

    if (!selectedPostId || !currentUserId || isMyProfile) {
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
      <main className="min-h-screen bg-white px-6 pb-28 pt-10 text-slate-950">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-bold text-indigo-600">
                Student Profile
              </p>

              <h1 className="text-3xl font-black">
                学生プロフィール
              </h1>
            </div>

            {isMyProfile && (
              <Link
                href="/mypage"
                className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white"
              >
                マイページへ
              </Link>
            )}
          </div>

          {isLoading ? (
            <p className="py-12 text-center text-slate-500">
              プロフィールを読み込み中...
            </p>
          ) : error ? (
            <p role="alert" className="text-red-600">
              {error}
            </p>
          ) : !profile ? (
            <div className="rounded-2xl border p-8 text-center text-slate-500">
              プロフィールが見つかりませんでした。
            </div>
          ) : (
            <>
              <FullProfile profile={profile} />

              {/* 他の学生にだけオファーフォームを表示 */}
              {!isMyProfile && currentUserId && (
                <section className="mt-10 rounded-3xl border border-indigo-200 bg-indigo-50 p-6">
                  <h2 className="text-xl font-black">
                    この学生を企画に招待する
                  </h2>

                  <p className="mt-2 text-sm text-slate-600">
                    自分の募集企画を選んで、参加オファーを送信できます。
                  </p>

                  {postsLoading ? (
                    <p className="mt-5 text-sm text-slate-500">
                      募集投稿を読み込み中...
                    </p>
                  ) : myPosts.length === 0 ? (
                    <div className="mt-5 rounded-2xl bg-white p-5">
                      <p className="text-sm text-slate-600">
                        オファーを送るには、先に募集投稿を作成してください。
                      </p>

                      <Link
                        href="/posts/new"
                        className="mt-3 inline-block text-sm font-bold text-indigo-600 underline"
                      >
                        募集投稿を作成する
                      </Link>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSendOffer}
                      className="mt-5 space-y-4"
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
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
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
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSending || !selectedPostId}
                        className="rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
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
                </section>
              )}

              <section className="mt-12">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">
                      制作した作品
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                      この学生が投稿した作品一覧です。
                    </p>
                  </div>

                  {isMyProfile && (
                    <Link
                      href="/works/new"
                      className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-bold transition hover:bg-slate-50"
                    >
                      作品を投稿する
                    </Link>
                  )}
                </div>

                {works.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">
                    まだ作品が投稿されていません。
                  </div>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {works.map((work) => (
                      <WorkCard
                        key={work.id}
                        work={work}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </AuthGuard>
  );
}
