"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthUser } from "../hooks/useAuthUser";
import { getUserProfile, saveUserProfile } from "../services/userService";
import { parseTags } from "../utils/tagUtils";
import IconCropper from "./IconCropper";
import ProfileLayout from "./ProfileLayout";
import type { UserProfile } from "../types/user";
const roleOptions = [
  "プログラマ",
  "2Dグラフィック",
  "3Dグラフィック",
  "サウンド",
  "企画",
  "その他",
];

const seminarOptions=[
  "未設定",
  "赤崎ゼミ",
  "石井ゼミ",
  "岡本ゼミ",
  "恩田ゼミ",
  "柿崎ゼミ",
  "樫村ゼミ",
  "川口ゼミ",
  "河内ゼミ",
  "坂本ゼミ",
  "定平ゼミ",
  "里見ゼミ",
  "須藤ゼミ",
  "寺井ゼミ",
  "土井ゼミ",
  "野上ゼミ",
  "華山ゼミ",
  "春口ゼミ",
  "藤橋ゼミ",
  "宮澤ゼミ",
  "山寺ゼミ",
];


const field = "w-full min-w-0 rounded-lg border border-unit-border bg-background px-2 py-1 text-base outline-none focus:border-unit-orange";
export default function ProfileEditor({onSaved}: {onSaved?:()=>void}) {
 const {uid,email,photoURL,isAllowedUser}=useAuthUser();
 const router=useRouter();
 const [draft,setDraft]=useState<UserProfile|null>(null);
 const [original,setOriginal]=useState("");
 const [error,setError]=useState("");
 const [saving,setSaving]=useState(false);
 const [crop,setCrop]=useState(false);
 useEffect(()=>{if(!uid||!isAllowedUser)return;let active=true;setDraft(null);setError("");getUserProfile(uid).then(p=>{if(!active)return;const name=p?.nickname||p?.name||"";const d:UserProfile={uid,email,name,nickname:name,grade:p?.grade??"",seminar:p?.seminar??"",shortBio:p?.shortBio??"",roles:p?.roles??[],otherRole:p?.otherRole??"",tools:p?.tools??"",bio:p?.bio??"",iconUrl:p?.iconUrl||photoURL||"",portfolioUrls:Array.from({length:3},(_,i)=>p?.portfolioUrls?.[i]??"")};setDraft(d);setOriginal(JSON.stringify(d));}).catch(()=>{if(active)setError("プロフィールを取得できませんでした。");});return()=>{active=false;};},[uid,email,photoURL,isAllowedUser]);
 const dirty=!!draft&&JSON.stringify(draft)!==original;
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty]);
 function cancel(){if(!saving&&(!dirty||window.confirm("変更を保存せずに戻りますか？")))router.push("/mypage");}
 function change<K extends keyof UserProfile>(key:K,value:UserProfile[K]){setDraft(p=>p?{...p,[key]:value}:p);}
 async function save(){if(!draft||saving||!isAllowedUser||draft.uid!==uid)return;const name=draft.nickname.trim();if(!name){setError("アカウント名を入力してください。");return;}if(draft.portfolioUrls.some(v=>v.trim()&&!/^https?:\/\//i.test(v.trim()))){setError("URLは https:// または http:// から入力してください。");return;}setSaving(true);setError("");try{await saveUserProfile({...draft,name,nickname:name,email,tools:parseTags(draft.tools).join(", "),portfolioUrls:draft.portfolioUrls.map(v=>v.trim())});setOriginal(JSON.stringify(draft));if(onSaved)onSaved();else router.replace("/mypage");}catch(e){console.error(e);setError("保存に失敗しました。もう一度お試しください。");}finally{setSaving(false);}}
 return <><div className="mb-2 flex items-center gap-2"><button type="button" disabled={saving} onClick={cancel} className="h-10 w-10 shrink-0 rounded-lg border border-unit-border bg-white" aria-label="戻る">‹</button><h1 className="min-w-0 flex-1 text-base font-black">プロフィール編集</h1><button type="button" disabled={!draft||saving||crop} onClick={()=>void save()} className="min-h-10 shrink-0 rounded-lg bg-unit-orange px-4 text-sm font-bold disabled:opacity-50">{saving?"保存中...":"保存"}</button></div>
 {draft?<fieldset disabled={saving} className="min-w-0 space-y-2"><ProfileLayout
 avatar={<div className="w-[64px] shrink-0"><button type="button" onClick={()=>setCrop(v=>!v)} className="flex h-[64px] w-[64px] items-center justify-center overflow-hidden rounded-full bg-secondary-light text-xl font-bold text-[#356B6E]" aria-label="画像を変更">{draft.iconUrl?<img src={draft.iconUrl} alt="" className="h-full w-full object-cover"/>:draft.nickname.slice(0,1)||"?"}</button><button type="button" onClick={()=>setCrop(v=>!v)} className="min-h-8 w-full text-[11px] font-bold text-[#356B6E]">画像を変更</button></div>}
 identity={<><label className="block text-xs font-bold">アカウント名<input className={field} value={draft.nickname} onChange={e=>change("nickname",e.target.value)}/></label><p className="break-all text-xs text-unit-muted">{email}</p><div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-1"><label className="text-xs">学年<select className={field} value={draft.grade} onChange={e=>change("grade",e.target.value)}><option value="">未設定</option>{["1年","2年","3年","4年"].map(v=><option key={v}>{v}</option>)}</select></label><label className="text-xs">所属ゼミ<select className={field} value={draft.seminar} onChange={e=>change("seminar",e.target.value)}><option value="">選択</option>{seminarOptions.map(v=><option key={v}>{v}</option>)}</select></label></div></>}
 roles={<div className="space-y-1">{crop&&<div className="rounded-xl border border-unit-border p-2"><IconCropper currentIconUrl={draft.iconUrl} onUploaded={url=>{change("iconUrl",url);setCrop(false);}}/></div>}<p className="text-xs font-bold">得意分野</p><div className="flex flex-wrap gap-1">{Array.from(new Set([...roleOptions,...draft.roles])).map(r=><button key={r} type="button" aria-pressed={draft.roles.includes(r)} onClick={()=>change("roles",draft.roles.includes(r)?draft.roles.filter(v=>v!==r):[...draft.roles,r])} className={`min-h-8 rounded-md border px-2 text-xs font-bold ${draft.roles.includes(r)?"border-unit-teal bg-secondary-light text-[#356B6E]":"border-unit-border bg-background text-unit-muted"}`}>{r}</button>)}</div>{draft.roles.includes("その他")&&<input aria-label="その他の得意分野" className={field} value={draft.otherRole} onChange={e=>change("otherRole",e.target.value)}/>}</div>}
 bio={<label className="block text-xs font-bold">自己紹介<textarea rows={2} className={field} value={draft.bio} onChange={e=>change("bio",e.target.value)}/></label>}
 tools={<div className="space-y-1"><label className="block text-xs font-bold">使用ツール<input className={field} value={draft.tools} onChange={e=>change("tools",e.target.value)}/></label><p className="text-xs text-unit-muted">「、」「,」区切り</p><div className="flex flex-wrap gap-1">{parseTags(draft.tools).map(t=><span key={t} className="rounded-md bg-secondary-light px-1.5 py-0.5 text-xs text-[#356B6E]">#{t}</span>)}</div></div>}
 portfolio={<div className="space-y-1 border-t border-unit-border pt-1.5"><p className="text-xs font-bold">ポートフォリオURL</p>{draft.portfolioUrls.map((v,i)=><input key={i} aria-label={`ポートフォリオURL ${i+1}`} className={field} type="url" placeholder={`URL ${i+1}`} value={v} onChange={e=>change("portfolioUrls",draft.portfolioUrls.map((u,j)=>i===j?e.target.value:u))}/>)}</div>}
 /></fieldset>:!error&&<p className="py-8 text-center text-sm text-unit-muted">読み込み中...</p>}{error&&<p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}</>;
}
