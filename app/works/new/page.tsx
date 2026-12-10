"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import AuthGuard from "../../../components/AuthGuard";
import RichTextEditor from "../../../components/RichTextEditor";
import { useAuthUser } from "../../../hooks/useAuthUser";
import { completeMission } from "../../../services/onboardingService";
import { createWork } from "../../../services/workService";
import { parseTags } from "../../../utils/tagUtils";

const roleOptions = [
  "プログラマ",
  "グラフィッカー",
  "サウンド",
  "企画",
  "シナリオ",
  "その他",
];

export default function NewWorkPage() {
  const router = useRouter();
  const { uid, email, isAllowedUser } = useAuthUser();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [roles, setRoles] = useState<string[]>([]);
  const [tools, setTools] = useState("");
  const [workUrl, setWorkUrl] = useState("");

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleRole = (role: string) => {
    setRoles((current) =>
      current.includes(role)
        ? current.filter((item) => item !== role)
        : [...current, role]
    );
  };

  const handleCreateWork = async () => {
    if (isSubmitting) return;

    if (!uid) {
      setMessage("ログインしてください。");
      return;
    }

    if (!title.trim() || !description.trim() || roles.length === 0) {
      setMessage("作品タイトル、作品説明、担当役割は必須です。");
      return;
    }

    const imageCount = (
      description.match(/!\[[^\]]*\]\([^)]+\)/g) || []
    ).length;

    if (imageCount > 2) {
      setMessage("画像は2枚までです。");
      return;
    }

    // URLが入力されている場合は形式を確認
    if (workUrl.trim()) {
      try {
        const url = new URL(workUrl.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        setMessage("作品URLは https:// から始まる形式で入力してください。");
        return;
      }
    }

    try {
      setIsSubmitting(true);
      setMessage("");

      const workId = await createWork({
        title: title.trim(),
        description,
        roles,
        tools: parseTags(tools),
        workUrl: workUrl.trim(),
        ownerId: uid,
        ownerEmail: email ?? "",
      });

      // MISSION 05
      if (isAllowedUser) {
        await completeMission(uid, "firstPost").catch((error) => {
          console.error("ミッションの保存に失敗しました:", error);
        });
      }
      router.push("/?tab=works");
      console.log("作成した作品ID:", workId);
    } catch (error) {
      console.error("作品投稿エラー:", error);
      setMessage("作品の投稿に失敗しました。もう一度お試しください。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthGuard>
      <main className="mx-auto max-w-3xl px-3 pb-8 pt-3 text-foreground sm:px-6 sm:pt-5">
        <div className="mb-3 flex items-center gap-3">
          <button type="button" aria-label="一覧に戻る" onClick={() => router.push("/?tab=works")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-unit-border bg-white text-unit-muted">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <div>
            <h1 className="text-xl font-black sm:text-2xl">作品を投稿する</h1>
            <p className="mt-0.5 text-xs text-unit-muted">君の「つくった」をみんなに届けよう。</p>
          </div>
        </div>

        <section className="space-y-4 rounded-2xl border border-unit-border bg-white p-3 sm:p-5">
          <h2 className="text-sm font-black">作品について</h2>
          {/* 作品タイトル */}
          <div>
            <label
              htmlFor="work-title"
              className="mb-1 block text-sm font-bold"
            >
              作品タイトル <span className="ml-1 text-[10px] text-[#356B6E]">必須</span>
            </label>

            <input
              id="work-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例：Unityで制作した2Dアクションゲーム"
              className="w-full min-w-0 rounded-lg border border-unit-border bg-background px-3 py-2.5 text-base text-foreground outline-none focus:border-unit-teal focus:ring-1 focus:ring-unit-teal"
            />
          </div>

          {/* 作品説明 */}
          <div>
            <p className="mb-1 text-sm font-bold">
              作品説明 <span className="ml-1 text-[10px] text-[#356B6E]">必須</span>
            </p>

            <RichTextEditor
              value={description}
              onChange={setDescription}
              placeholder="作品の内容、工夫した点、自分が担当した部分などを書いてください。"
            />
          </div>

        </section>
        <section className="mt-3 space-y-4 rounded-2xl border border-unit-border bg-white p-3 sm:p-5">
          <h2 className="text-sm font-black">制作情報</h2>
          {/* 担当役割 */}
          <div>
            <p className="mb-2 text-sm font-bold">
              担当した役割 <span className="ml-1 text-[10px] text-[#356B6E]">必須</span>
            </p>

            <div className="flex flex-wrap gap-2">
              {roleOptions.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => toggleRole(role)}
                  aria-pressed={roles.includes(role)}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold transition ${
                    roles.includes(role)
                      ? "border-unit-teal bg-secondary-light text-[#356B6E]"
                      : "border-unit-border bg-background text-unit-muted"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* 使用ツール */}
          <div>
            <label
              htmlFor="work-tools"
              className="mb-1 block text-sm font-bold"
            >
              使用ツール <span className="ml-1 text-[10px] text-unit-muted">任意</span>
            </label>

            <input
              id="work-tools"
              value={tools}
              onChange={(e) => setTools(e.target.value)}
              placeholder="例：Unity, C#, Aseprite"
              className="w-full min-w-0 rounded-lg border border-unit-border bg-background px-3 py-2.5 text-base text-foreground outline-none focus:border-unit-teal focus:ring-1 focus:ring-unit-teal"
            />

            <p className="mt-1.5 text-xs text-unit-muted">
              「,」または「、」で区切って入力できます。
            </p>

            {parseTags(tools).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parseTags(tools).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-secondary-light px-2 py-1 text-xs font-bold text-[#356B6E]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 作品URL */}
          <div>
            <label
              htmlFor="work-url"
              className="mb-1 block text-sm font-bold"
            >
              作品URL <span className="ml-1 text-[10px] text-unit-muted">任意</span>
            </label>

            <input
              id="work-url"
              type="url"
              value={workUrl}
              onChange={(e) => setWorkUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full min-w-0 rounded-lg border border-unit-border bg-background px-3 py-2.5 text-base text-foreground outline-none focus:border-unit-teal focus:ring-1 focus:ring-unit-teal"
            />

            <p className="mt-1.5 text-xs text-unit-muted">
              GitHub、作品公開ページ、紹介動画などのURLを入力できます。
            </p>
          </div>

        </section>
        <div className="mt-3 space-y-2">
          {/* 投稿ボタン */}
          <button
            type="button"
            onClick={handleCreateWork}
            disabled={isSubmitting}
            className="w-full min-h-12 rounded-xl bg-unit-teal px-4 py-3 text-sm font-bold text-foreground transition hover:brightness-95 disabled:opacity-50"
          >
            {isSubmitting ? "投稿中..." : "作品を投稿する"}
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
