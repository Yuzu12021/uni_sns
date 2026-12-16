
import Link from "next/link";
import PostAuthor from "./PostAuthor";
import { parseTags } from "../utils/tagUtils";
import type { Work } from "../types/work";

type WorkCardProps = {
  work: Work;
};

export default function WorkCard({
  work,
}: WorkCardProps) {
  const tags = parseTags(work.tools);
  const isWarmColor =
    work.roles.includes("企画") ||
    work.roles.includes("サウンド");

  return (
    <article
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-unit-border bg-white text-foreground shadow-[0_2px_8px_rgba(56,46,39,0.04)] transition hover:-translate-y-0.5 hover:border-unit-teal hover:shadow-md"
    >

      <div className="border-b border-unit-border px-3 py-2"><PostAuthor ownerId={work.ownerId} ownerEmail={work.ownerEmail} /></div>
      <Link href={`/works/${work.id}`} className="flex flex-1 flex-col">
      {/* サムネイル・プレースホルダー */}
      <div
        className={`relative isolate flex aspect-[16/10] items-center justify-center overflow-hidden ${
          isWarmColor
            ? "bg-[#FFF1D5] text-[#9A4B17]"
            : "bg-secondary-light text-[#356B6E]"
        }`}
      >
        <div
          aria-hidden="true"
          className={`absolute -right-10 -top-16 -z-10 h-44 w-44 rounded-full ${
            isWarmColor
              ? "bg-unit-yellow"
              : "bg-unit-teal"
          }`}
        />

        <div
          aria-hidden="true"
          className={`absolute -bottom-16 -left-10 -z-10 h-36 w-36 rounded-full ${
            isWarmColor
              ? "bg-unit-orange"
              : "bg-unit-cream"
          }`}
        />

        <div
          aria-hidden="true"
          className="absolute bottom-4 right-5 h-8 w-8 rotate-45 border border-current opacity-20"
        />

        <div className="flex flex-col items-center gap-3">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-12 w-12"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m3 17 6-6 4 4 3-3 5 5" />
          </svg>

          <span className="text-[10px] font-bold tracking-[0.2em]">
            CREATIVE WORKS
          </span>

        </div>
      </div>

      {/* 作品情報 */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">

        <h2 className="mb-3 break-words text-base font-bold leading-relaxed tracking-tight transition group-hover:text-[#356B6E]">
          {work.title}
        </h2>

        {/* 担当した役割 */}
        <div className="mb-2">
          <p className="mb-2 text-[11px] font-bold text-unit-muted">
            担当した役割
          </p>

          <div className="flex flex-wrap gap-1.5">
            {work.roles.map((role) => (
              <span
                key={role}
                className="rounded-md bg-secondary-light px-2.5 py-1.5 text-xs font-bold text-[#356B6E]"
              >
                {role}
              </span>
            ))}

            {work.roles.length === 0 && (
              <span className="text-xs text-unit-muted">
                未設定
              </span>
            )}
          </div>
        </div>

        {/* 使用ツール */}
        {tags.length > 0 && (
          <div className="mb-3">

            <p className="mb-2 text-[11px] font-bold text-unit-muted">
              使用ツール
            </p>

            <div className="flex flex-wrap gap-2">
              {tags.map((tool) => (
                <span
                  key={tool}
                  className="break-all rounded-md bg-background px-2.5 py-1 text-xs font-medium text-unit-muted"
                >
                  #{tool}
                </span>
              ))}
            </div>

          </div>
        )}

        {/* 詳細への導線 */}
        <div className="mt-auto flex items-center justify-between border-t border-unit-border pt-2">

          <span className="text-xs font-bold text-[#356B6E]">
            作品を見る
          </span>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 text-[#356B6E] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          >
            <path d="M7 17 17 7M7 7h10v10" />
          </svg>

        </div>
      </div>
      </Link>
    </article>
  );
}
