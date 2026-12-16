
"use client";

import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth, db } from "../lib/firebase";
import { useAuthUser } from "../hooks/useAuthUser";

export default function UserMenu() {
  const router = useRouter();
  const { email, uid, photoURL, isAllowedUser } = useAuthUser();
  const [profileIcon, setProfileIcon] = useState("");
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  useEffect(() => {
    setProfileIcon("");
    setFailedUrls([]);
    if (!uid || !isAllowedUser) return;
    return onSnapshot(doc(db, "users", uid), (snapshot) => {
      setProfileIcon(snapshot.data()?.iconUrl || "");
      setFailedUrls([]);
    }, (err) => { console.error(err); setProfileIcon(""); });
  }, [uid, isAllowedUser]);
  const icon = [profileIcon, photoURL].find(url => url && !failedUrls.includes(url));

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = async () => {
    if (isLoggingOut) return;

    const confirmed = window.confirm(
      "ログアウトしますか？"
    );

    if (!confirmed) return;

    try {
      setIsLoggingOut(true);

      await signOut(auth);
      router.replace("/login");
    } catch (error) {
      console.error("ログアウトに失敗しました:", error);
      window.alert("ログアウトに失敗しました。");
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!email) return null;

  return (
    <div className="flex items-center gap-3">

      {/* アカウントアイコン */}
      <Link href="/mypage" aria-label="マイページ" title="マイページ"
        className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-unit-border bg-secondary-light text-[#356B6E] hover:border-unit-teal">
        {icon ? (
          <img src={icon} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" onError={() => setFailedUrls(prev => [...prev, icon])} />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="h-5 w-5" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></svg>
        )}
      </Link>

      {/* ログアウトボタン */}
      <button
        type="button"
        onClick={logout}
        disabled={isLoggingOut}
        aria-label="ログアウト"
        title="ログアウト"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-unit-border bg-white text-unit-muted transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 md:h-10 md:w-10"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path d="M10 17l5-5-5-5" />
          <path d="M15 12H3" />
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
        </svg>
      </button>

    </div>
  );
}
