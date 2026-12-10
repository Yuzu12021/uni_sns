
"use client";

type SearchFilterSectionProps = {
  keyword: string;
  setKeyword: (value: string) => void;
  selectedRole: string;
  setSelectedRole: (value: string) => void;
  sortType: string;
  setSortType: (value: string) => void;
};

const roleCategories = [
  { label: "すべて", value: "", icon: "✦" },
  { label: "プログラマ", value: "プログラマ", icon: "⌘" },
  { label: "グラフィッカー", value: "グラフィッカー", icon: "✎" },
  { label: "サウンド", value: "サウンド", icon: "♪" },
  { label: "企画", value: "企画", icon: "◇" },
  { label: "シナリオ", value: "シナリオ", icon: "▣" },
  { label: "その他", value: "その他", icon: "…" },
];

export default function SearchFilterSection({
  keyword,
  setKeyword,
  selectedRole,
  setSelectedRole,
  sortType,
  setSortType,
}: SearchFilterSectionProps) {
  return (
    <section className="space-y-7">

      {/* キーワード検索 */}
      <div>
        <label
          htmlFor="search-keyword"
          className="mb-3 block text-sm font-bold"
        >
          キーワード
        </label>

        <div className="flex items-center gap-3 rounded-xl border border-unit-border bg-background px-4 focus-within:border-unit-orange">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="h-5 w-5 shrink-0 text-unit-muted"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <input
            id="search-keyword"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="企画名・ジャンルで検索"
            className="min-w-0 flex-1 bg-transparent py-4 text-sm outline-none"
          />

          {keyword && (
            <button
              type="button"
              aria-label="キーワードをクリア"
              onClick={() => setKeyword("")}
              className="text-unit-muted hover:text-foreground"
            >
              ✕
            </button>
          )}

        </div>
      </div>

      {/* 募集職種 */}
      <div>

        <h3 className="mb-3 text-sm font-bold">
          募集職種
        </h3>

        <div
          role="group"
          aria-label="募集職種で絞り込む"
          className="grid grid-cols-2 gap-2 min-[380px]:grid-cols-3 lg:grid-cols-4"
        >
          {roleCategories.map((role) => {
            const isActive = selectedRole === role.value;

            return (
              <button
                key={role.label}
                type="button"
                aria-pressed={isActive}
                onClick={() =>
                  setSelectedRole(
                    selectedRole === role.value
                      ? ""
                      : role.value
                  )
                }
                className={`flex flex-col items-center justify-center gap-2 rounded-xl border px-2 py-5 transition ${
                  isActive
                    ? "border-unit-orange bg-primary-light text-[#B94B00]"
                    : "border-unit-border bg-background text-foreground hover:border-unit-teal hover:bg-secondary-light"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="text-2xl"
                >
                  {role.icon}
                </span>

                <span className="text-xs font-bold">
                  {role.label}
                </span>
              </button>
            );
          })}
        </div>

      </div>

      {/* 並び替え */}
      <div>
        <label
          htmlFor="search-sort"
          className="mb-3 block text-sm font-bold"
        >
          並び替え
        </label>

        <select
          id="search-sort"
          value={sortType}
          onChange={(e) => setSortType(e.target.value)}
          className="w-full rounded-xl border border-unit-border bg-background px-4 py-4 text-sm font-medium outline-none focus:border-unit-orange"
        >
          <option value="new">新着順</option>
          <option value="deadline">締切が近い順</option>
        </select>
      </div>

      {/* 条件リセット */}
      <button
        type="button"
        onClick={() => {
          setKeyword("");
          setSelectedRole("");
          setSortType("new");
        }}
        className="w-full rounded-xl border border-unit-border px-4 py-3 text-xs font-bold text-unit-muted transition hover:bg-background hover:text-foreground"
      >
        検索条件をリセット
      </button>

    </section>
  );
}
