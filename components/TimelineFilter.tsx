"use client";

export type Filters = { roles: string[]; tool: string; status: "all" | "open" | "closed" };
export const defaultFilters: Filters = { roles: [], tool: "", status: "open" };
export function hasFilters(value: Filters, works: boolean) {
  return Boolean(value.roles.length || value.tool || (!works && value.status !== "open"));
}
const baseRoles = ["プログラマ", "グラフィッカー", "サウンド", "企画", "シナリオ", "その他"];
export default function TimelineFilter({ works, value, onChange, tools, roles, open, onClose }: {
  works: boolean; value: Filters; onChange: (v: Filters) => void; tools: string[]; roles: string[]; open: boolean; onClose: () => void;
}) {
  const update = (patch: Partial<Filters>) => onChange({ ...value, ...patch });
  const selected = works ? "border-unit-teal bg-secondary-light text-[#356B6E]" : "border-unit-orange bg-primary-light text-[#B94B00]";
  return <div className={`grid transition-[grid-template-rows] duration-[250ms] ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`} inert={!open} aria-hidden={!open}>
    <div className="min-h-0 overflow-hidden">
      <section id="timeline-filters" className="mx-auto max-w-4xl space-y-2 border-t border-unit-border px-3 py-3 sm:px-5">
        <div className="flex items-center justify-between"><h2 className="text-sm font-bold">{works ? "作品" : "募集"}の絞り込み</h2><button type="button" className="min-h-9 text-xs text-unit-muted underline" onClick={() => onChange({ ...defaultFilters, roles: [] })}>リセット</button></div>
        <div className="text-xs font-bold">{works ? "担当分野" : "募集職種"}</div>
        <div className="flex flex-wrap gap-1.5">{[...new Set([...baseRoles, ...roles])].map(role => <button type="button" key={role} aria-pressed={value.roles.includes(role)} onClick={() => update({ roles: value.roles.includes(role) ? value.roles.filter(r => r !== role) : [...value.roles, role] })} className={`min-h-9 rounded-lg border px-2.5 text-xs font-medium ${value.roles.includes(role) ? selected : "border-unit-border bg-background text-foreground"}`}>{role}</button>)}</div>
        <label className="block text-xs font-bold">使用ツール<select className="mt-1 block min-h-10 w-full rounded-lg border border-unit-border bg-background px-2 text-base" value={value.tool} onChange={e => update({ tool: e.target.value })}><option value="">指定なし</option>{tools.map(t => <option key={t} value={t}>{t}</option>)}</select></label>
        {!works && <div><p className="mb-1 text-xs font-bold">募集状況</p><div className="grid grid-cols-3 gap-1">{([['open','募集中'],['all','すべて'],['closed','募集終了']] as const).map(([status,label]) => <button type="button" key={status} aria-pressed={value.status === status} onClick={() => update({status})} className={`min-h-9 rounded-lg border text-xs ${value.status === status ? selected : "border-unit-border bg-background"}`}>{label}</button>)}</div></div>}
        <button type="button" onClick={onClose} className={`min-h-10 w-full rounded-lg text-sm font-bold ${works ? "bg-secondary-light text-[#356B6E]" : "bg-primary-light text-[#B94B00]"}`}>閉じる ↑</button>
      </section>
    </div>
  </div>;
}
