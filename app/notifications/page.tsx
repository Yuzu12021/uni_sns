"use client";
import Link from "next/link";
import {useEffect,useState,useCallback} from "react";
import AuthGuard from "../../components/AuthGuard";
import {useAuthUser} from "../../hooks/useAuthUser";
import {auth} from "../../lib/firebase";
import {getApplicationsByOwnerId,getApplicationsByApplicantId} from "../../services/applicationService";
import {getOffersByRecipientId,getOffersByOwnerId} from "../../services/offerService";
import {getPostById} from "../../services/postService";
import type {Offer} from "../../types/offer";
import type {Application} from "../../types/application";
export default function Page(){
 const {uid}=useAuthUser();
 const [tab,setTab]=useState("all");
 const [apps,setApps]=useState<(Application & {incoming:boolean;title:string})[]>([]);
 const [offers,setOffers]=useState<(Offer & {incoming:boolean})[]>([]);
 const [processingOfferId,setProcessingOfferId]=useState<string|null>(null);
 const [offerError,setOfferError]=useState("");const [offerSuccess,setOfferSuccess]=useState("");
 const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 const load=useCallback(async()=>{if(!uid)return;setLoading(true);setError("");try{
 const [a,b,c,d]=await Promise.all([getApplicationsByOwnerId(uid),getApplicationsByApplicantId(uid),getOffersByRecipientId(uid),getOffersByOwnerId(uid)]);
 const rows=[...(a as Application[]).map(x=>({...x,incoming:true})),...(b as Application[]).map(x=>({...x,incoming:false}))];
 setApps(await Promise.all(rows.map(async x=>({...x,title:(await getPostById(x.postId).catch(()=>null))?.title||"募集投稿"}))));setOffers([...c.map(x=>({...x,incoming:true})),...d.map(x=>({...x,incoming:false}))]);
 }catch(e){console.error(e);setError("通知を取得できませんでした。");}finally{setLoading(false);}},[uid]);
 useEffect(()=>{void load();},[load]);
  async function handleOfferStatusChange(
    offerId: string,
    status: "accepted" | "rejected"
  ) {
    if (processingOfferId) return;

    setProcessingOfferId(offerId);
    setOfferError("");
    setOfferSuccess("");

    try {
      const user = auth.currentUser;

      if (!user || user.uid !== uid) {
        throw new Error("ログイン情報を確認してください。");
      }

      const token = await user.getIdToken();

      const response = await fetch(
        `/api/offers/${encodeURIComponent(offerId)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "オファーの処理に失敗しました。"
        );
      }

      // 成功後に一覧を再取得
      await load();

      setOfferSuccess(
        status === "accepted"
          ? "オファーを承認しました！チャット画面を確認してください。"
          : "オファーを辞退しました。"
      );
    } catch (error) {
      setOfferError(
        error instanceof Error
          ? error.message
          : "オファーの処理に失敗しました。"
      );
    } finally {
      setProcessingOfferId(null);
    }
  }


 const status=(s:string)=>s==="pending"?"返事待ち":s==="accepted"?"承認済み":"辞退・不承認";
 return <AuthGuard><main className="mx-auto max-w-3xl space-y-3 px-3 pb-24 pt-3 text-foreground"><h1 className="text-xl font-black">通知</h1><div className="grid grid-cols-4 rounded-xl border border-unit-border bg-white">{[["all","すべて"],["applications","応募"],["offers","オファー"],["likes","いいね"]].map(([id,label])=><button key={id} onClick={()=>setTab(id)} className={`min-h-12 border-b-2 text-xs font-bold ${tab===id?"border-unit-orange text-[#B94B00]":"border-transparent text-unit-muted"}`}>{label}</button>)}</div>{loading?<p>読み込み中...</p>:error?<p role="alert">{error}</p>:<>{offerError&&<p role="alert" className="text-red-600">{offerError}</p>}{offerSuccess&&<p role="status">{offerSuccess}</p>}{(tab==="all"||tab==="applications")&&<section className="space-y-2">{apps.map(a=><article key={a.id} className="space-y-2 rounded-xl border border-unit-border bg-white p-3"><p className="text-xs font-bold text-[#B94B00]">{a.incoming?"届いた応募":"送った応募"} ／ {status(a.status)}</p><p className="text-sm font-bold">{a.title}</p><Link className="block text-sm text-[#356B6E]" href={`/posts/${a.postId}${a.incoming?"#applicants":""}`}>{a.incoming?"応募者を確認する":"募集内容を見る"} ›</Link></article>)}{!apps.length&&<p className="text-sm text-unit-muted">応募はありません。</p>}</section>}{(tab==="all"||tab==="offers")&&<section className="space-y-2">{offers.map(a=><article key={a.id} className="space-y-2 rounded-xl border border-unit-border bg-white p-3"><p className="text-xs font-bold text-[#356B6E]">{a.incoming?"届いたオファー":"送ったオファー"} ／ {status(a.status)}</p><p className="text-sm font-bold">{a.postTitle}</p><p className="whitespace-pre-wrap break-words text-sm">{a.message}</p><Link href={`/posts/${a.postId}`} className="text-sm text-[#356B6E]">募集内容を見る ›</Link>{a.incoming&&a.status==="pending"&&<div className="flex gap-2"><button disabled={!!processingOfferId} onClick={()=>void handleOfferStatusChange(a.id,"accepted")} className="min-h-11 flex-1 rounded-lg bg-unit-teal text-sm font-bold">承認する</button><button disabled={!!processingOfferId} onClick={()=>void handleOfferStatusChange(a.id,"rejected")} className="min-h-11 flex-1 rounded-lg border border-unit-border text-sm font-bold">辞退する</button></div>}</article>)}{!offers.length&&<p className="text-sm text-unit-muted">オファーはありません。</p>}</section>}{tab==="likes"&&<p className="text-sm text-unit-muted">いいね通知は準備中です。</p>}</>}</main></AuthGuard>;
}
