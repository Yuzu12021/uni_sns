"use client";
import { useState } from "react";
import RichTextEditor from "./RichTextEditor";
import { postImages, validThumbnail } from "../utils/postPreview";
import { parseTags } from "../utils/tagUtils";
import type { Post } from "../types/post";

const roleOptions = [
  "プログラマ",
  "グラフィッカー",
  "サウンド",
  "企画",
  "シナリオ",
  "その他",
];

const countOptions = ["1人", "2人", "3人", "4人", "5人以上"];

export type RecruitmentValues = Pick<Post, "title" | "description" | "genre" | "tools" | "neededCount" | "deadline" | "roles" | "thumbnailUrl">;

type Props = { initial?: RecruitmentValues; mode: "new" | "edit"; onSave: (values: RecruitmentValues) => Promise<void>; onCancel: () => void };

export default function RecruitmentForm({ initial, mode, onSave, onCancel }: Props) {
  const editing = mode === "edit";

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(initial?.thumbnailUrl ?? "");
  const images = postImages(description);
  const [genre, setGenre] = useState(initial?.genre ?? "");
  const [tools, setTools] = useState(initial?.tools ?? "");
  const [neededCount, setNeededCount] = useState(initial?.neededCount ?? "");
  const [deadline, setDeadline] = useState(initial?.deadline ?? "");
  const [roles, setRoles] = useState<string[]>(initial?.roles ?? []);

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

    const imageCount =
    (description.match(/!\[/g) || []).length;
    
    if (imageCount > 2) {
      setMessage("画像は2枚までです。");
      return;
    }  
    if (!title.trim() || !description.trim() || !parseTags(genre).length || roles.length === 0 || !neededCount) {
      setMessage("タイトル、内容、ジャンル、募集職種、募集人数は必須です。");
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");
      await onSave({ title: title.trim(), description, genre: parseTags(genre).join(", "), roles, tools: parseTags(tools).join(", "), neededCount, deadline, thumbnailUrl: validThumbnail(description, thumbnailUrl) });
    } catch (error) {
      console.error("募集投稿エラー:", error);
      setMessage(error instanceof Error ? error.message : "保存に失敗しました。もう一度お試しください。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
      <main className="mx-auto max-w-3xl px-3 pb-8 pt-3 text-foreground sm:px-6 sm:pt-5">
        <div className="mb-3 flex items-center gap-3">
          <button type="button" aria-label="戻る" onClick={onCancel} disabled={isSubmitting} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-unit-border bg-white text-unit-muted">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <div>
            <h1 className="text-xl font-black sm:text-2xl">{editing ? "募集投稿を編集する" : "メンバーを募集する"}</h1>
            <p className="mt-0.5 text-xs text-unit-muted">{editing ? "企画の情報を更新しよう。" : "「つくりたい」を仲間につなげよう。"}</p>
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
            onChange={value=>{setDescription(value);setThumbnailUrl(old=>validThumbnail(value,old));}}/>
            {images.length>0 && <div className="mt-2 space-y-2"><p className="text-xs font-bold">サムネイル（任意・1枚）</p><div className="grid grid-cols-2 gap-2">{images.map(image=><button type="button" key={image.url} aria-pressed={thumbnailUrl===image.url} onClick={()=>setThumbnailUrl(old=>old===image.url?"":image.url)} className={`overflow-hidden rounded-lg border text-xs ${thumbnailUrl===image.url?"border-unit-orange bg-primary-light":"border-unit-border"}`}><img src={image.url} alt={image.alt||"本文画像"} className="aspect-video w-full object-cover"/><span className="block p-2">{thumbnailUrl===image.url?"✓ 設定済み（解除）":"サムネイルに設定"}</span></button>)}</div></div>}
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
            {isSubmitting ? "保存中..." : editing ? "変更を保存する" : "募集を投稿する"}
          </button>

          {message && (
            <p role="alert" className="text-sm font-bold text-red-600">
              {message}
            </p>
          )}
        </div>
      </main>
  );
}