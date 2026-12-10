"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "../../../components/AuthGuard";
import { useAuthUser } from "../../../hooks/useAuthUser";
import { completeMission } from "../../../services/onboardingService";
import { createPost } from "../../../services/postService";
import RichTextEditor from "../../../components/RichTextEditor";
import {parseTags} from "../../../utils/tagUtils";


const roleOptions = [
  "プログラマ",
  "グラフィッカー",
  "サウンド",
  "企画",
  "シナリオ",
  "その他",
];

const countOptions = ["1人", "2人", "3人", "4人", "5人以上"];

export default function NewPostPage() {
  const { uid, email, isAllowedUser } = useAuthUser();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("");
  const [tools, setTools] = useState("");
  const [neededCount, setNeededCount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [roles, setRoles] = useState<string[]>([]);

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleRole = (role: string) => {
    setRoles((current) =>
      current.includes(role)
        ? current.filter((item) => item !== role)
        : [...current, role]
    );
  };

  const handleCreatePost = async () => {
    if (isSubmitting) return;
    if (!uid) {
      setMessage("ログインしてください。");
      return;
    }
    const imageCount =
    (description.match(/!\[/g) || []).length;
    
    if (imageCount > 2) {
      setMessage("画像は2枚までです。");
      return;
    }  
    if (!title || !description || !genre || roles.length === 0 || !neededCount) {
      setMessage("タイトル、内容、ジャンル、募集職種、募集人数は必須です。");
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");
      await createPost({
        title,
        description,
        genre,
        roles,
        tools,
        neededCount,
        deadline,
        ownerId: uid,
        ownerEmail: email,
      });

      // MISSION 05
      if (isAllowedUser) {
        await completeMission(uid, "firstPost").catch((error) => {
          console.error("ミッションの保存に失敗しました:", error);
        });
      }
      router.push("/");
    } catch (error) {
      console.error("募集投稿エラー:", error);
      setMessage("募集の投稿に失敗しました。もう一度お試しください。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthGuard>
      <main className="mx-auto max-w-3xl px-3 pb-8 pt-3 text-foreground sm:px-6 sm:pt-5">
        <div className="mb-3 flex items-center gap-3">
          <button type="button" aria-label="一覧に戻る" onClick={() => router.push("/")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-unit-border bg-white text-unit-muted">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <div>
            <h1 className="text-xl font-black sm:text-2xl">メンバーを募集する</h1>
            <p className="mt-0.5 text-xs text-unit-muted">「つくりたい」を仲間につなげよう。</p>
          </div>
        </div>

        <section className="space-y-4 rounded-2xl border border-unit-border bg-white p-3 sm:p-5">
          <h2 className="text-sm font-black">企画について</h2>
          <div>
            <label className="mb-1 block text-sm font-bold text-foreground">
              タイトル <span className="ml-1 text-[10px] text-[#B94B00]">必須</span>
            </label>
            <input
              className="w-full min-w-0 rounded-lg border border-unit-border bg-background px-3 py-2.5 text-base text-foreground outline-none focus:border-unit-orange focus:ring-1 focus:ring-unit-orange"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例：短編ホラーゲームを一緒に作りたい！"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-foreground">
              制作内容 <span className="ml-1 text-[10px] text-[#B94B00]">必須</span>
            </label>
            <RichTextEditor
            value={description}
            onChange={setDescription}/>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-foreground">
              プロジェクトタグ <span className="ml-1 text-[10px] text-[#B94B00]">必須</span>
            </label>
            <input
              className="w-full min-w-0 rounded-lg border border-unit-border bg-background px-3 py-2.5 text-base text-foreground outline-none focus:border-unit-orange focus:ring-1 focus:ring-unit-orange"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder="例：ファンタジー, 癒し系, アクション"
            />
            {parseTags(genre).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parseTags(genre).map((tag) => (
                  <span
                  key={tag}
                  className="rounded-md bg-primary-light px-2 py-1 text-xs font-bold text-[#B94B00]">
                    #{tag}
                    </span>
                ))}
              </div>
            )}
            <p className="mt-1.5 text-xs text-unit-muted">
              「,」または「、」で区切って複数のタグを入力できます。
            </p>
          </div>

        </section>
        <section className="mt-3 space-y-4 rounded-2xl border border-unit-border bg-white p-3 sm:p-5">
          <h2 className="text-sm font-black">募集条件</h2>
          <div>
            <label className="mb-2 block text-sm font-bold text-foreground">
              募集職種 <span className="ml-1 text-[10px] text-[#B94B00]">必須</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {roleOptions.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => toggleRole(role)}
                  aria-pressed={roles.includes(role)}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold transition ${
                    roles.includes(role)
                      ? "border-unit-orange bg-primary-light text-[#B94B00]"
                      : "border-unit-border bg-background text-unit-muted"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-foreground">
              使用ツール <span className="ml-1 text-[10px] text-unit-muted">任意</span>
            </label>
            <input
              className="w-full min-w-0 rounded-lg border border-unit-border bg-background px-3 py-2.5 text-base text-foreground outline-none focus:border-unit-orange focus:ring-1 focus:ring-unit-orange"
              value={tools}
              onChange={(e) => setTools(e.target.value)}
              placeholder="例：Unity, Blender, Aseprite"
            />
            <p className="mt-1.5 text-xs text-unit-muted">
              「,」または「、」で区切って複数のツールを入力できます。
            </p>
              {parseTags(tools).length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {parseTags(tools).map((tag) => (
                    <span
                    key={tag}
                    className="rounded-md bg-secondary-light px-2 py-1 text-xs font-bold text-[#356B6E]">
                      #{tag}
                      </span>
                    ))}
                    </div>
              )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-foreground">
              募集人数 <span className="ml-1 text-[10px] text-[#B94B00]">必須</span>
            </label>
            <select
              className="w-full min-w-0 rounded-lg border border-unit-border bg-background px-3 py-2.5 text-base text-foreground outline-none focus:border-unit-orange focus:ring-1 focus:ring-unit-orange"
              value={neededCount}
              onChange={(e) => setNeededCount(e.target.value)}
            >
              <option value="">選択してください</option>
              {countOptions.map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-foreground">
              締切 <span className="ml-1 text-[10px] text-unit-muted">任意</span>
            </label>
            <input
              type="date"
              className="w-full min-w-0 rounded-lg border border-unit-border bg-background px-3 py-2.5 text-base text-foreground outline-none focus:border-unit-orange focus:ring-1 focus:ring-unit-orange"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>

        </section>
        <div className="mt-3 space-y-2">
          <button
            type="button"
            onClick={handleCreatePost}
            disabled={isSubmitting}
            className="w-full min-h-12 rounded-xl bg-unit-orange px-4 py-3 text-sm font-bold text-foreground transition hover:brightness-95 disabled:opacity-50"
          >
            {isSubmitting ? "投稿中..." : "募集を投稿する"}
          </button>

          {message && (
            <p role="alert" className="text-sm font-bold text-red-600">
              {message}
            </p>
          )}
        </div>
      </main>
    </AuthGuard>
  );
}