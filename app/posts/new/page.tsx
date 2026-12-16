"use client";
import { useRouter } from "next/navigation";
import AuthGuard from "../../../components/AuthGuard";
import RecruitmentForm from "../../../components/RecruitmentForm";
import { useAuthUser } from "../../../hooks/useAuthUser";
import { createPost } from "../../../services/postService";
import { completeMission } from "../../../services/onboardingService";
export default function NewPostPage() {
  const router = useRouter();
  const { uid, email, isAllowedUser } = useAuthUser();
  return <AuthGuard><RecruitmentForm mode="new" onCancel={() => router.push("/")} onSave={async values => {
    if (!uid || !isAllowedUser) throw new Error("ログインしてください。");
    await createPost({...values, ownerId: uid, ownerEmail: email ?? ""});
    await completeMission(uid, "firstPost").catch(console.error);
    router.push("/");
  }}/></AuthGuard>;
}
