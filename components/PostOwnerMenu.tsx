"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function PostOwnerMenu({id,closed,busy,onClosePost,onDeletePost,onApplicants}:{id:string;closed:boolean;busy:boolean;onClosePost:()=>void;onDeletePost:()=>void;onApplicants?:()=>void}) {
  const [open,setOpen]=useState(false);
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!open)return;
    const outside=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false);};
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};
    document.addEventListener("pointerdown",outside); document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[open]);
  const item="block min-h-11 w-full px-4 py-3 text-left text-sm hover:bg-background disabled:opacity-40";
  return <div ref={ref} className={`relative shrink-0 ${open?"z-40":""}`}>
    <button type="button" aria-label="投稿管理" aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="flex h-11 w-11 items-center justify-center rounded-full text-unit-muted hover:bg-background"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button>
    {open&&<div className="absolute right-0 top-full z-40 w-48 rounded-xl border border-unit-border bg-white shadow-lg">
      <Link href={`/posts/${id}/edit`} onClick={()=>setOpen(false)} className={item}>投稿を編集</Link>
      {onApplicants?<button type="button" className={item} onClick={()=>{setOpen(false);onApplicants();}}>応募者を確認</button>:<Link href={`/posts/${id}#applicants`} onClick={()=>setOpen(false)} className={item}>応募者を確認</Link>}
      <button type="button" disabled={closed||busy} className={item} onClick={()=>{setOpen(false);onClosePost();}}>募集を終了</button>
      <button type="button" disabled={busy} className={`${item} border-t border-unit-border text-red-700`} onClick={()=>{setOpen(false);onDeletePost();}}>投稿を削除</button>
    </div>}
  </div>;
}
