"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import AuthGuard from "../../components/AuthGuard";
import { useAuthUser } from "../../hooks/useAuthUser";
import { subscribeChatRoomsByMemberId } from "../../services/chatService";
import type { ChatRoom } from "../../types/chat";

export default function ChatsPage() {
  const { uid, isAllowedUser } = useAuthUser();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    setRooms([]); setError(""); setLoading(true);
    if (!uid || !isAllowedUser) return;
    return subscribeChatRoomsByMemberId(uid, data => {
      setRooms(data); setLoading(false);
    }, err => { console.error(err); setError("チャットを取得できませんでした。"); setLoading(false); });
  }, [uid, isAllowedUser]);
  return <AuthGuard>
    <main className="mx-auto max-w-3xl px-3 py-3 sm:px-6 sm:py-6">
      <h1 className="text-xl font-black">チャット</h1>
      <p className="mb-3 mt-1 text-xs text-unit-muted">参加中の企画の制作仲間とやりとりしよう。</p>
      {loading ? <p className="p-4 text-sm text-unit-muted">読み込み中...</p> : error ? <p role="alert" className="p-4 text-sm text-red-600">{error}</p> : rooms.length === 0 ? (
        <section className="rounded-xl border border-unit-border bg-white p-6 text-center">
          <p className="text-sm font-bold">まだチャットはありません</p>
          <p className="mt-2 text-xs text-unit-muted">企画への参加が承認されると、ここに表示されます。</p>
          <Link href="/" className="mt-4 inline-flex rounded-lg bg-primary-light px-4 py-3 text-xs font-bold text-[#B94B00]">募集を探す</Link>
        </section>
      ) : <div className="overflow-hidden rounded-xl border border-unit-border bg-white divide-y divide-unit-border">
        {rooms.map(room => <Link key={room.id} href={`/chats/${room.id}`} className="flex items-center gap-3 p-3 hover:bg-background">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-light text-[#356B6E]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.5-4A8.5 8.5 0 1 1 21 11.5Z" /></svg>
          </span>
          <div className="min-w-0 flex-1"><h2 className="truncate text-sm font-bold">{room.postTitle}</h2><p className="mt-1 truncate text-xs text-unit-muted">参加メンバー：{room.memberIds.length}人</p></div>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-4 w-4 shrink-0 text-unit-muted" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
        </Link>)}
      </div>}
    </main>
  </AuthGuard>;
}
