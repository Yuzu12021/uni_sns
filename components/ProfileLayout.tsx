import type { ReactNode } from "react";

export default function ProfileLayout({ avatar, identity, roles, bio, tools, portfolio }: Record<"avatar" | "identity" | "roles" | "bio" | "tools" | "portfolio", ReactNode>) {
  return <section className="space-y-2 rounded-2xl border border-unit-border bg-white p-3 sm:p-4">
    <div className="flex items-start gap-2">{avatar}<div className="min-w-0 flex-1 space-y-1">{identity}</div></div>
    {roles}{bio}{tools}{portfolio}
  </section>;
}
