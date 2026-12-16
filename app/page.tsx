"use client";
import {Suspense,useEffect,useState} from "react";
import {useRouter,useSearchParams} from "next/navigation";
import Link from "next/link";
import AuthGuard from "../components/AuthGuard";
import UniTGuide from "../components/UniTGuide";
import TimelineFilter,{defaultFilters,type Filters} from "../components/TimelineFilter";
import TimelineCards from "../components/TimelineCards";
import {useTimelineData} from "../hooks/useTimelineData";
import {toolsOf,normalize} from "../utils/timelineSearch";
import {isPostClosed} from "../utils/postStatus";
function HomeContent(){const router=useRouter();const params=useSearchParams();const worksTab=params.get("tab")==="works";const [pf,setPf]=useState<Filters>({...defaultFilters});const [wf,setWf]=useState<Filters>({...defaultFilters});const {posts,works,loading,error}=useTimelineData();const [guideTarget,setGuideTarget]=useState<string|null>(null);
 function changeTab(works:boolean){router.push(works?"/?tab=works":"/",{scroll:false})}
 useEffect(()=>{const handler=(e:Event)=>{const t=(e as CustomEvent<string>).detail;if(t!=="posts"&&t!=="works")return;setGuideTarget(t);router.push(t==="works"?"/?tab=works":"/",{scroll:false})};window.addEventListener("unit:guide-timeline",handler);return()=>window.removeEventListener("unit:guide-timeline",handler)},[router]);
 useEffect(()=>{if(guideTarget===(worksTab?"works":"posts")){document.getElementById("unit-timeline")?.scrollIntoView({behavior:"smooth"});setGuideTarget(null)}},[guideTarget,worksTab]);
 const f=worksTab?wf:pf;const source=worksTab?works:posts;const tools=[...new Set(source.flatMap(p=>toolsOf(p.tools)))].sort();const common=(p:{roles:string[];tools:string|string[]})=>(!f.role||p.roles.includes(f.role))&&(!f.tool||toolsOf(p.tools).some(t=>normalize(t)===normalize(f.tool)));
 const items=worksTab?works.filter(common):posts.filter(p=>common(p)&&(f.status==="all"||(f.status==="closed"?isPostClosed(p):!isPostClosed(p)))).sort((a,b)=>f.sort==="deadline"?(a.deadline||"9999").localeCompare(b.deadline||"9999"):0);
 return <main className="min-h-screen bg-background"><div className="sticky top-[65px] z-40 border-b border-unit-border bg-white md:top-[81px]"><div role="tablist" aria-label="タイムライン" className="mx-auto grid max-w-4xl grid-cols-2">{[false,true].map(w=><button key={String(w)} role="tab" aria-selected={worksTab===w} onClick={()=>changeTab(w)} className={`h-12 border-b-[3px] text-sm ${worksTab===w?(w?"border-unit-teal font-bold text-[#356B6E]":"border-unit-orange font-bold text-[#B94B00]"):"border-transparent text-unit-muted"}`}>{w?"作品":"募集"}</button>)}</div></div><div className="mx-auto max-w-4xl space-y-3 px-3 pb-28 pt-3 sm:px-5"><UniTGuide/><div id="unit-timeline" className="scroll-mt-32 space-y-2"><TimelineFilter key={worksTab?"works":"posts"} works={worksTab} value={f} onChange={worksTab?setWf:setPf} tools={tools}/>{loading?<p className="py-10 text-center text-sm text-unit-muted">読み込み中...</p>:error?<p role="alert" className="p-4 text-sm text-red-700">{error}</p>:<><p className="text-xs text-unit-muted">{items.length}件</p><TimelineCards items={items}/></>}</div></div><Link href={worksTab?"/works/new":"/posts/new"} aria-label={worksTab?"作品を投稿":"募集を投稿"} className={`fixed bottom-[calc(84px+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full text-3xl shadow-lg md:bottom-24 md:right-8 ${worksTab?"bg-unit-teal":"bg-unit-orange"}`}>＋</Link></main>
}
export default function Home(){return <AuthGuard><Suspense fallback={<p className="p-4">読み込み中...</p>}><HomeContent/></Suspense></AuthGuard>}
