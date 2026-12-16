"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthUser } from "../hooks/useAuthUser";
const items = [
 {href:"/",label:"ホーム",path:"M3 10l9-7 9 7M5 9v12h14V9M9 21v-7h6v7"},
 {href:"/search",label:"検索",path:"M20 20l-4-4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"},
 {href:"/notifications",label:"通知",path:"M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"},
 {href:"/chats",label:"チャット",path:"M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.5-4A8.5 8.5 0 1 1 21 11.5Z"}
];
export default function FloatingNav(){
 const pathname=usePathname(); const router=useRouter(); const {loading,uid,isAllowedUser}=useAuthUser();
 useEffect(()=>{const open=()=>router.push("/search");window.addEventListener("unit:open-search",open);return()=>window.removeEventListener("unit:open-search",open)},[router]);
 if(loading||!uid||!isAllowedUser||pathname==="/login")return null;
 return <nav aria-label="メインナビゲーション" className="fixed inset-x-0 bottom-0 z-[60] border-t border-unit-border bg-white pb-[env(safe-area-inset-bottom)] md:left-1/2 md:right-auto md:bottom-4 md:w-[360px] md:-translate-x-1/2 md:rounded-2xl md:border md:shadow-lg md:pb-0"><div className="mx-auto grid h-[72px] max-w-lg grid-cols-4">{items.map(item=>{const active=item.href==="/"?pathname==="/"||pathname.startsWith("/posts/")||pathname.startsWith("/works/"):pathname===item.href||pathname.startsWith(item.href+"/");return <Link key={item.href} href={item.href} aria-current={active?"page":undefined} className={`flex flex-col items-center justify-center gap-1 text-[11px] ${active?"font-bold text-[#B94B00]":"text-unit-muted"}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active?2.2:1.7} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true"><path d={item.path}/></svg>{item.label}</Link>})}</div></nav>
}
