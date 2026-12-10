
"use client";

import { useRef, useState } from "react";
import { uploadImageToCloudinary } from "../services/cloudinaryService";

type RichTextEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "内容を入力してください。",
}: RichTextEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const imageCount = (
    value.match(/!\[[^\]]*\]\([^)]+\)/g) || []
  ).length;

  const insertText = (text: string) => {
    onChange(value + text);
  };

  const handleImageButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (imageCount >= 2) {
      alert("画像は2枚まで挿入できます。");
      event.target.value = "";
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("画像ファイルを選択してください。");
      event.target.value = "";
      return;
    }

    try {
      setIsUploading(true);

      const imageUrl = await uploadImageToCloudinary(file);

      const altText = window.prompt(
        "画像説明を入力してください（任意）"
      );

      const imageMarkdown =
        `\n![${altText || "画像"}](${imageUrl})\n`;

      onChange(value + imageMarkdown);
    } catch (error) {
      console.error(error);
      alert("画像のアップロードに失敗しました。");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const toolClass = "flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-unit-muted transition hover:bg-white hover:text-foreground focus-visible:outline-2 focus-visible:outline-unit-orange disabled:opacity-40";

  return (
    <div className="min-w-0 space-y-1.5">
      <div className="overflow-hidden rounded-lg border border-unit-border bg-white transition focus-within:border-unit-orange">
        <div className="flex items-center gap-0.5 overflow-x-auto border-b border-unit-border bg-background px-1 py-1">
          <button type="button" title="太字" aria-label="太字" className={toolClass} onClick={() => insertText("**太字**")}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 12h9a4 4 0 0 1 0 8H6zM6 4h8a4 4 0 0 1 0 8H6z" /></svg>
          </button>
          <button type="button" title="斜体" aria-label="斜体" className={toolClass} onClick={() => insertText("*斜体*")}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M19 4h-9M14 20H5M15 4 9 20" /></svg>
          </button>
          <button type="button" title="打消し線" aria-label="打消し線" className={toolClass} onClick={() => insertText("~~打消し線~~")}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 7c-1-2-3-3-5-3-3 0-5 2-5 4 0 2 2 3 5 4M7 17c1 2 3 3 5 3 3 0 5-2 5-4 0-1-.5-2-1.5-2.5M3 12h18" /></svg>
          </button>
          <span className="mx-1 h-5 w-px shrink-0 bg-unit-border" aria-hidden="true" />
          <button type="button" title="リンクを挿入" aria-label="リンクを挿入" className={toolClass} onClick={() => insertText("[リンク名](https://example.com)")}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m10 13 4-4M8 16l-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0M16 8l1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(0 1)" /></svg>
          </button>
          <button type="button" title="画像を挿入" aria-label="画像を挿入" className={toolClass} onClick={handleImageButtonClick} disabled={isUploading || imageCount >= 2}>
            {isUploading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-unit-border border-t-unit-orange" aria-hidden="true" />
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m3 17 5-5 4 4 4-5 5 6" /></svg>
            )}
          </button>
          <span role="status" className="shrink-0 pr-1 text-[11px] tabular-nums text-unit-muted">{isUploading ? "送信中" : `${imageCount}/2`}</span>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
        </div>
        <textarea
          aria-label="本文"
          className="block min-h-36 w-full resize-y bg-white px-3 py-3 text-base leading-relaxed text-foreground outline-none placeholder:text-unit-muted"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2 text-[11px] text-unit-muted">
        <span>Markdown対応</span>
        <span>画像は最大2枚</span>
      </div>
    </div>
  );
}
