"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getUserProfile } from "../services/userService";
import type { UserProfile } from "../types/user";
type PostAuthorProps = {
  ownerId: string;
  ownerEmail: string;
  /** 旧呼び出し元との互換性のため残す。遷移は常に直接行う。 */
  onOpenProfile?: (profile: UserProfile) => void;
};
export default function PostAuthor({ ownerId, ownerEmail }: PostAuthorProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setProfile(null);
    setFailed(false);
    if (ownerId) void getUserProfile(ownerId).then(data => { if (active) setProfile(data); }).catch(console.error);
    return () => { active = false; };
  }, [ownerId]);
  const name = profile?.nickname || profile?.name || ownerEmail || "投稿者";
  const content = <>
    {profile?.iconUrl && !failed ? <img src={profile.iconUrl} alt="" onError={() => setFailed(true)} className="h-9 w-9 shrink-0 rounded-full border border-unit-border object-cover" /> : <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary-light text-sm font-bold text-[#356B6E]">{name.slice(0,1)}</span>}
    <span className="min-w-0"><span className="block truncate text-sm font-bold text-foreground">{name}</span>{profile?.grade && <span className="block text-[11px] text-unit-muted">{profile.grade}</span>}</span>
  </>;
  const cls = "flex min-h-11 min-w-0 items-center gap-2 text-left";
  return ownerId ? <Link href={`/users/${encodeURIComponent(ownerId)}`} onClick={e => e.stopPropagation()} className={cls}>{content}</Link> : <div className={cls}>{content}</div>;
}
