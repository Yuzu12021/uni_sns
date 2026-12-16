
import {
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../lib/firebase";
import type { UserProfile } from "../types/user";

export type MissionId =
  | "profileCompleted"
  | "searchUsed"
  | "projectViewed"
  | "workViewed"
  | "firstPost";

export type OnboardingProgress = Partial<
  Record<MissionId | "dismissed", boolean>
>;

export const missions: {
  id: MissionId;
  title: string;
  description: string;
  buttonLabel: string;
  href: string;
}[] = [
  {
    id: "profileCompleted",
    title: "まずは自己紹介！",
    description:
      "君はどんなことが得意かな？ プロフィールを登録して、制作仲間に自分のことを知ってもらおう！",
    buttonLabel: "プロフィールを編集する",
    href: "/mypage/edit",
  },
  {
    id: "searchUsed",
    title: "自分に合った企画を探そう！",
    description:
      "どんな企画があるのかな？ キーワードや募集職種で絞り込んでみよう！",
    buttonLabel: "検索・絞り込みを使う",
    href: "/",
  },
  {
    id: "projectViewed",
    title: "気になる企画をのぞいてみよう！",
    description:
      "気になる募集を見つけたら、詳細をチェック！ どんな企画なのか見てみよう。",
    buttonLabel: "募集一覧へ",
    href: "/",
  },
  {
    id: "workViewed",
    title: "みんなの「つくった」を見てみよう！",
    description:
      "同じ大学にはどんなクリエイターがいるのかな？ 気になる作品を開いてみよう！",
    buttonLabel: "作品一覧へ",
    href: "/?tab=works",
  },
  {
    id: "firstPost",
    title: "今度は君が発信する番！",
    description:
      "一緒に制作する仲間を募集したり、自分の作品を紹介したりしてみよう！",
    buttonLabel: "投稿してみる",
    href: "/",
  },
];

export function getProfileRequirements(
  profile: Partial<UserProfile> | null
) {
  return [
    {
      label: "アカウント名",
      completed: Boolean(profile?.nickname?.trim() || profile?.name?.trim()),
    },
    {
      label: "学年",
      completed: Boolean(profile?.grade?.trim()),
    },
    {
      label: "得意分野",
      completed:
        profile?.roles?.some(
          (role) =>
            role !== "その他"
              ? Boolean(role.trim())
              : Boolean(profile.otherRole?.trim())
        ) ?? false,
    },
  ];
}

export function isProfileCompleted(
  profile: Partial<UserProfile> | null
) {
  return getProfileRequirements(profile).every(
    (item) => item.completed
  );
}

export async function completeMission(
  uid: string,
  missionId: MissionId
) {
  if (!uid) return;

  await setDoc(
    doc(db, "users", uid),
    {
      onboarding: {
        [missionId]: true,
        updatedAt: serverTimestamp(),
      },
    },
    { merge: true }
  );
}

export async function dismissOnboarding(uid: string) {
  if (!uid) throw new Error("ログイン情報がありません。");
  await setDoc(doc(db, "users", uid), {
    onboarding: { dismissed: true },
  }, { merge: true });
}
