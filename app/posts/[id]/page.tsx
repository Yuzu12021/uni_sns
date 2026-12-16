"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthGuard from "../../../components/AuthGuard";
import RoleBadge from "../../../components/RoleBadge";
import { useAuthUser } from "../../../hooks/useAuthUser";
import { completeMission } from "../../../services/onboardingService";
import {
  createApplication,
  getApplicationsByPostId,
  hasAlreadyApplied,
} from "../../../services/applicationService";


import { getPostById } from "../../../services/postService";
import { Post } from "../../../types/post";
import {
  closePost,
  deletePost,
} from "../../../services/postService";
import { parseTags } from "../../../utils/tagUtils";
import PostOwnerMenu from "../../../components/PostOwnerMenu";
import PostAuthor from "../../../components/PostAuthor";
import DescriptionRenderer from "../../../components/DescriptionRenderer";
import Link from "next/link";
import ApplicationList from "../../../components/ApplicationList";
import { Application } from "../../../types/application";
import { isPostClosed } from "../../../utils/postStatus";

export default function PostDetailPage() {
  const params = useParams();
  const postId = params.id as string;

  const { uid, email, isAllowedUser } = useAuthUser();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyMessage, setApplyMessage] = useState("");
  const [isApplied, setIsApplied] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [checkError, setCheckError] = useState(false);
  const [applicationError, setApplicationError] = useState(false);

  const isOwner = post?.ownerId === uid;
  const router = useRouter();
  const isClosed = post ? isPostClosed(post) : false;

  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    let isActive = true;
    const fetchPost = async () => {
      setLoading(true);
      setPost(null);
      try {
        const postData = await getPostById(postId);
        if (isActive) setPost(postData);
      } catch (error) {
        console.error("募集の取得に失敗しました:", error);
      } finally {
        if (isActive) setLoading(false);
      }
    };
    void fetchPost();
    return () => { isActive = false; };
  }, [postId]);

  // MISSION 03
  useEffect(() => {
    if (!uid || !isAllowedUser || loading || !post) return;
    void completeMission(uid, "projectViewed").catch((error) => {
      console.error("募集閲覧ミッションの保存に失敗しました:", error);
    });
  }, [uid, isAllowedUser, loading, post]);

  useEffect(() => {
    let active = true;
    setChecking(true); setIsApplied(false); setCheckError(false); setApplyMessage("");
    if (!uid || !postId || !post || post.id !== postId || isOwner || !isAllowedUser) return;
    void hasAlreadyApplied(postId, uid).then(value => { if (active) setIsApplied(value); })
      .catch(error => { console.error(error); if (active) setCheckError(true); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [postId, uid, post, isOwner, isAllowedUser]);

  useEffect(() => {
    let active = true;
    setApplications([]); setApplicationError(false);
    if (!postId || !isOwner || !isAllowedUser || post?.id !== postId) return;
    void getApplicationsByPostId(postId).then(data => { if (active) setApplications(data as Application[]); })
      .catch(error => { console.error(error); if (active) setApplicationError(true); });
    return () => { active = false; };
  }, [postId, isOwner, isAllowedUser, post?.id]);

  useEffect(()=>{
    if(loading||!post||!isOwner||window.location.hash!=="#applicants")return;
    const frame=requestAnimationFrame(()=>document.getElementById("applicants")?.scrollIntoView());
    return ()=>cancelAnimationFrame(frame);
  },[loading,post,isOwner]);

  const handleApply = async () => {
    if (busy || checking || checkError || isApplied) return;
    if (!post || !uid || !email || !isAllowedUser) {
      setApplyMessage("ログイン情報を確認できませんでした。");
      return;
    }

    if (post.ownerId === uid) {
      setApplyMessage("自分の投稿には応募できません。");
      return;
    }

    if(isPostClosed(post)){
      setApplyMessage("この募集は終了しています。");
      return;
    }
    setBusy(true);
    try {
    const alreadyApplied = await hasAlreadyApplied(postId, uid);

    if (alreadyApplied) {
      setIsApplied(true);
      setApplyMessage("すでに応募済みです。");
      return;
    }

    await createApplication({
      postId,
      postOwnerId: post.ownerId,
      applicantId: uid,
      applicantEmail: email,
    });

    setIsApplied(true);
    setApplyMessage("応募しました！");
    } catch (error) { console.error(error); setApplyMessage("応募に失敗しました。再度お試しください。"); } finally { setBusy(false); }

  };

  const handleClosePost = async () => {
    if (!post || !isOwner || !isAllowedUser || busy || isClosed) return;
    if (!window.confirm("募集を終了しますか？")) return;
    setBusy(true);
    try { await closePost(postId, "manual"); setPost({...post, status: "応募終了"}); }
    catch (error) { console.error(error); setApplyMessage("募集の終了に失敗しました。"); }
    finally { setBusy(false); }
  };
  const handleDeletePost = async () => {
    if (!post || !isOwner || !isAllowedUser || busy || !window.confirm("この投稿を削除しますか？")) return;
    setBusy(true);
    try { await deletePost(postId); router.push("/"); }
    catch (error) { console.error(error); setApplyMessage("投稿の削除に失敗しました。"); }
    finally { setBusy(false); }
  };

  if (loading || !post || post.id !== postId) return <AuthGuard><main className="mx-auto max-w-3xl px-3 py-4 text-sm text-unit-muted">{loading ? "読み込み中..." : "投稿が見つかりませんでした。"}</main></AuthGuard>;
  const genres = parseTags(post.genre);
  const tools = parseTags(post.tools);
  const buttonLabel = isClosed ? "応募終了" : checking ? "応募状況を確認中..." : checkError ? "応募状況を確認できません" : isApplied ? "応募済み" : busy ? "応募中..." : "この募集に応募する";
  return (
    <AuthGuard>
      <main className={`mx-auto max-w-3xl px-3 pt-2 text-foreground sm:px-6 ${isOwner ? "pb-24" : "pb-44"}`}>
        <div className="relative mb-2 flex items-center justify-between">
          <Link href="/" className="flex min-h-11 items-center gap-1 text-sm font-medium text-unit-muted"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>募集一覧</Link>

        </div>
        <article className="space-y-4 rounded-2xl border border-unit-border bg-white p-3 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1"><PostAuthor ownerId={post.ownerId} ownerEmail={post.ownerEmail}/></div>
            <span className={`shrink-0 rounded-full px-2.5 py-1.5 text-xs font-bold ${isClosed?"bg-red-50 text-red-700":"bg-primary-light text-[#B94B00]"}`}>{isClosed?"応募終了":"募集中"}</span>
            {isOwner&&isAllowedUser&&<PostOwnerMenu id={postId} closed={isClosed} busy={busy} onClosePost={()=>void handleClosePost()} onDeletePost={()=>void handleDeletePost()} onApplicants={()=>document.getElementById("applicants")?.scrollIntoView({behavior:"smooth"})}/>}
          </div>
          <div className="space-y-2"><h1 className="break-words text-xl font-black leading-snug sm:text-2xl">{post.title}</h1>
            {genres.length>0 && <div className="flex flex-wrap gap-1.5">{genres.map(tag=><span key={tag} className="break-all rounded-md bg-primary-light px-2 py-1 text-xs text-[#B94B00]">#{tag}</span>)}</div>}
          </div>
          <section className="space-y-2 border-t border-unit-border pt-3"><h2 className="text-sm font-bold">募集条件</h2>
            <div className="space-y-3 rounded-xl bg-background p-3">
              <div><p className="mb-1.5 text-xs text-unit-muted">募集職種</p><div className="flex flex-wrap gap-1.5">{post.roles.map(role=><RoleBadge key={role} role={role}/>)}</div></div>
              <dl className="space-y-2 border-t border-unit-border pt-2 text-sm"><div className="flex justify-between gap-2"><dt className="text-unit-muted">募集人数</dt><dd className="font-bold">{post.neededCount||"未設定"}</dd></div><div className="flex justify-between gap-2"><dt className="text-unit-muted">応募締切</dt><dd className="font-bold">{post.deadline||"未設定"}</dd></div></dl>
              <div className="border-t border-unit-border pt-2"><p className="mb-1.5 text-xs text-unit-muted">使用ツール</p><div className="flex flex-wrap gap-1.5">{tools.length?tools.map(tag=><span key={tag} className="break-all rounded-md bg-secondary-light px-2 py-1 text-xs text-[#356B6E]">#{tag}</span>):<span className="text-xs text-unit-muted">未設定</span>}</div></div>
            </div>
          </section>
          <section className="space-y-2"><h2 className="text-sm font-bold">制作内容</h2><div className="min-w-0 break-words text-sm leading-relaxed [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-lg [&_pre]:overflow-x-auto">{post.summary && <p className="mb-3 rounded-lg bg-background p-3 font-medium whitespace-pre-wrap">{post.summary}</p>}{post.imageUrls === undefined ? <DescriptionRenderer content={post.description}/> : <><p className="whitespace-pre-wrap break-words">{post.description}</p>{post.imageUrls.length>0 && <div className="mt-3 grid gap-2 sm:grid-cols-2">{post.imageUrls.map(url=><a key={url} href={url} target="_blank" rel="noopener noreferrer"><img src={url} alt="企画の添付画像" className="w-full rounded-lg"/></a>)}</div>}</>}</div></section>
        </article>
        {isOwner ? <section id="applicants" className="mt-3 scroll-mt-24 rounded-2xl border border-unit-border bg-white p-3 sm:p-5">{applyMessage && <p role="status" className="mb-2 text-sm">{applyMessage}</p>}{applicationError?<p role="alert" className="text-sm text-red-700">応募者一覧を取得できませんでした。</p>:<ApplicationList applications={applications} postId={postId} postTitle={post.title} ownerId={post.ownerId}/>}</section> : <div className="fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom))] z-[55] border-t border-unit-border bg-white/95 px-3 py-2 backdrop-blur md:bottom-[96px]"><div className="mx-auto max-w-3xl space-y-1 sm:px-3">{(applyMessage||checkError)&&<p role="status" className="text-center text-xs text-unit-muted">{checkError?"ページを再読み込みしてください。":applyMessage}</p>}<button type="button" disabled={isClosed||checking||checkError||isApplied||busy} onClick={handleApply} className="min-h-12 w-full rounded-xl bg-unit-orange px-4 py-3 text-sm font-bold disabled:bg-background disabled:text-unit-muted">{buttonLabel}</button></div></div>}
      </main>
    </AuthGuard>
  );
}
