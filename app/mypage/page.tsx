
"use client";
import type { Application } from "../../types/application";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import AuthGuard from "../../components/AuthGuard";
import PostCard from "../../components/PostCard";
import FullProfile from "../../components/FullProfile";
import ProfileEditor from "../../components/ProfileEditor";

import { auth } from "../../lib/firebase";
import { useAuthUser } from "../../hooks/useAuthUser";

import { getPostsByOwner } from "../../services/postService";
import { getUserProfile } from "../../services/userService";
import { getApplicationsByOwnerId } from "../../services/applicationService";
import { getChatRoomsByMemberId } from "../../services/chatService";
import { getOffersByRecipientId } from "../../services/offerService";

import type { Post } from "../../types/post";
import type { UserProfile } from "../../types/user";
import type { ChatRoom } from "../../types/chat";
import type { Offer } from "../../types/offer";

export default function MyPage() {
  const { uid, photoURL } = useAuthUser();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  useEffect(() => {
  const params = new URLSearchParams(
    window.location.search
  );

  if (params.get("edit") === "true") {
    setIsEditing(true);
  }
}, []);

  const [applicationCounts, setApplicationCounts] =
    useState<Record<string, number>>({});

  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);

  // 受信オファー
  const [receivedOffers, setReceivedOffers] = useState<Offer[]>([]);
  const [processingOfferId, setProcessingOfferId] = useState<string | null>(
    null
  );
  const [offerError, setOfferError] = useState("");
  const [offerSuccess, setOfferSuccess] = useState("");
  const [pageError, setPageError] = useState("");

  const fetchMyPageData = useCallback(async () => {
    if (!uid) return;

    try {
      setPageError("");

      const [
        profileData,
        postData,
        applications,
        chatData,
        offers,
      ] = await Promise.all([
        getUserProfile(uid),
        getPostsByOwner(uid),
        getApplicationsByOwnerId(uid),
        getChatRoomsByMemberId(uid),
        getOffersByRecipientId(uid),
      ]);

      const counts: Record<string, number> = {};

      
(applications as Application[]).forEach((application) => {
  counts[application.postId] =
    (counts[application.postId] || 0) + 1;
});


      setProfile(profileData);
      setMyPosts(postData);
      setApplicationCounts(counts);
      setChatRooms(chatData);
      setReceivedOffers(offers);
    } catch (error) {
      console.error("マイページの取得に失敗:", error);
      setPageError("マイページの情報を取得できませんでした。");
    }
  }, [uid]);

  useEffect(() => {
    void fetchMyPageData();
  }, [fetchMyPageData]);

  async function handleOfferStatusChange(
    offerId: string,
    status: "accepted" | "rejected"
  ) {
    if (processingOfferId) return;

    setProcessingOfferId(offerId);
    setOfferError("");
    setOfferSuccess("");

    try {
      const user = auth.currentUser;

      if (!user || user.uid !== uid) {
        throw new Error("ログイン情報を確認してください。");
      }

      const token = await user.getIdToken();

      const response = await fetch(
        `/api/offers/${encodeURIComponent(offerId)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "オファーの処理に失敗しました。"
        );
      }

      // 成功後に一覧とチャットを再取得
      await fetchMyPageData();

      setOfferSuccess(
        status === "accepted"
          ? "オファーを承認しました！参加中プロジェクトを確認してください。"
          : "オファーを辞退しました。"
      );
    } catch (error) {
      setOfferError(
        error instanceof Error
          ? error.message
          : "オファーの処理に失敗しました。"
      );
    } finally {
      setProcessingOfferId(null);
    }
  }

  return (
    <AuthGuard>
      <main className="mx-auto max-w-6xl px-6 py-10 text-slate-950">
        <div className="mb-8">
          <p className="mb-2 text-sm font-bold text-slate-500">
            My Page
          </p>
          <h1 className="text-3xl font-bold">
            マイページ
          </h1>
        </div>

        {pageError && (
          <p role="alert" className="mb-6 text-sm text-red-600">
            {pageError}
          </p>
        )}

        {/* プロフィール */}
        <section className="mb-10">
          {profile ? (
            <FullProfile
              profile={profile}
              photoURL={photoURL}
            />
          ) : (
            <div className="rounded-3xl border bg-white p-6 text-slate-500">
              プロフィールが未設定です。
            </div>
          )}

          <button
            onClick={() => setIsEditing((prev) => !prev)}
            className="mt-4 w-full rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white"
          >
            {isEditing
              ? "編集を閉じる"
              : "プロフィールを編集する"}
          </button>

          {isEditing && (
            <div className="mt-6">
              <ProfileEditor
  onSaved={() => {
    void fetchMyPageData();
    setIsEditing(false);

    const url = new URL(window.location.href);

    url.searchParams.delete("edit");

    window.history.replaceState(
      window.history.state,
      "",
      url.toString()
    );
  }}
/>
            </div>
          )}
        </section>

        {/* 届いたオファー */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-2xl font-bold">
              届いたオファー
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              企画者から届いた参加のお誘いです。
            </p>
          </div>

          {offerError && (
            <p role="alert" className="mb-4 text-sm font-bold text-red-600">
              {offerError}
            </p>
          )}

          {offerSuccess && (
            <p role="status" className="mb-4 text-sm font-bold text-green-700">
              {offerSuccess}
            </p>
          )}

          {receivedOffers.length === 0 ? (
            <div className="rounded-3xl border bg-white p-6 text-sm text-slate-600">
              まだオファーは届いていません。
            </div>
          ) : (
            <div className="space-y-4">
              {receivedOffers.map((offer) => (
                <article
                  key={offer.id}
                  className="rounded-3xl border bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-indigo-600">
                        Project Offer
                      </p>

                      <h3 className="mt-1 text-lg font-bold">
                        {offer.postTitle}
                      </h3>
                    </div>

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">
                      {offer.status === "pending"
                        ? "返事待ち"
                        : offer.status === "accepted"
                          ? "承認済み"
                          : "辞退済み"}
                    </span>
                  </div>

                  {offer.message && (
                    <p className="mt-4 whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                      {offer.message}
                    </p>
                  )}

                  <Link
                    href={`/posts/${offer.postId}`}
                    className="mt-4 inline-block text-sm font-bold text-indigo-600 underline"
                  >
                    募集内容を見る
                  </Link>

                  {offer.status === "pending" && (
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          void handleOfferStatusChange(
                            offer.id,
                            "accepted"
                          )
                        }
                        disabled={processingOfferId !== null}
                        className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
                      >
                        {processingOfferId === offer.id
                          ? "処理中..."
                          : "承認する"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void handleOfferStatusChange(
                            offer.id,
                            "rejected"
                          )
                        }
                        disabled={processingOfferId !== null}
                        className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold disabled:opacity-50"
                      >
                        辞退する
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 参加中プロジェクト */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-2xl font-bold">
              参加中プロジェクト
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              承認された企画のチャット一覧です。
            </p>
          </div>

          {chatRooms.length === 0 ? (
            <div className="rounded-3xl border bg-white p-6 text-sm font-bold text-slate-600">
              参加中のプロジェクトはまだありません。
            </div>
          ) : (
            <div className="space-y-3">
              {chatRooms.map((chat) => (
                <Link
                  key={chat.id}
                  href={`/chats/${chat.id}`}
                  className="block rounded-3xl border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-slate-500">
                        Project Chat
                      </p>
                      <h3 className="mt-1 text-lg font-bold">
                        {chat.postTitle}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-slate-600">
                        参加メンバー：{chat.memberIds.length}人
                      </p>
                    </div>

                    <span className="rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-white">
                      開く
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 自分の募集投稿 */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">
                自分の投稿
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                あなたが作成した募集投稿です。
              </p>
            </div>

            <Link
              href="/posts/new"
              className="rounded-2xl border px-5 py-3 text-sm font-bold"
            >
              新規投稿
            </Link>
          </div>

          {myPosts.length === 0 ? (
            <div className="rounded-3xl border bg-white p-8 text-center text-slate-500">
              まだ投稿がありません。
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {myPosts.map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  title={post.title}
                  genre={post.genre}
                  roles={post.roles}
                  neededCount={post.neededCount}
                  deadline={post.deadline}
                  status={post.status}
                  ownerId={post.ownerId}
                  ownerEmail={post.ownerEmail}
                  applicationCount={
                    applicationCounts[post.id] || 0
                  }
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </AuthGuard>
  );
}
