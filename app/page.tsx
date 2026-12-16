"use client";
import {Suspense,useEffect,useRef,useState} from "react";
import {useRouter,useSearchParams} from "next/navigation";
import Link from "next/link";
import AuthGuard from "../components/AuthGuard";
import UniTGuide from "../components/UniTGuide";
import TimelineFilter,{defaultFilters,hasFilters,type Filters} from "../components/TimelineFilter";
import TimelineCards from "../components/TimelineCards";
import {useTimelineData} from "../hooks/useTimelineData";
import {toolsOf,normalize} from "../utils/timelineSearch";
import {isPostClosed} from "../utils/postStatus";
function HomeContent(){
 const router=useRouter();const params=useSearchParams();const worksTab=params.get("tab")==="works";
 const [pf,setPf]=useState<Filters>({...defaultFilters});const [wf,setWf]=useState<Filters>({...defaultFilters});
 const {posts,works,loading,error}=useTimelineData();const [guideTarget,setGuideTarget]=useState<string|null>(null);
 const [filterOpen,setFilterOpen]=useState(false);
 const [height,setHeight]=useState<number>();const postPanel=useRef<HTMLDivElement>(null);const workPanel=useRef<HTMLDivElement>(null);
 const touch=useRef<{x:number;y:number}|null>(null);
 function changeTab(w:boolean){setFilterOpen(false);if(w!==worksTab)router.push(w?"/?tab=works":"/",{scroll:false});}
 function toggleFilter(w:boolean){if(w===worksTab)setFilterOpen(v=>!v);else{router.push(w?"/?tab=works":"/",{scroll:false});setFilterOpen(true);}}
 useEffect(()=>{const handler=(e:Event)=>{const t=(e as CustomEvent<string>).detail;if(t!=="posts"&&t!=="works")return;setGuideTarget(t);router.push(t==="works"?"/?tab=works":"/",{scroll:false})};window.addEventListener("unit:guide-timeline",handler);return()=>window.removeEventListener("unit:guide-timeline",handler)},[router]);
 useEffect(()=>{if(guideTarget===(worksTab?"works":"posts")){document.getElementById("unit-timeline")?.scrollIntoView({behavior:"smooth"});setGuideTarget(null)}},[guideTarget,worksTab]);
 useEffect(()=>{const panel=worksTab?workPanel.current:postPanel.current;if(!panel)return;const measure=()=>setHeight(panel.offsetHeight);measure();const observer=new ResizeObserver(measure);observer.observe(panel);return()=>observer.disconnect()},[worksTab,loading,error]);
 const common=(p:{roles:string[];tools:string|string[]},f:Filters)=>(!f.roles.length||f.roles.some(r=>p.roles.includes(r)))&&(!f.tool||toolsOf(p.tools).some(t=>normalize(t)===normalize(f.tool)));
 const postItems=posts.filter(p=>common(p,pf)&&(pf.status==="all"||(pf.status==="closed"?isPostClosed(p):!isPostClosed(p))));
 const workItems=works.filter(p=>common(p,wf));const tools=[...new Set((worksTab?works:posts).flatMap(p=>toolsOf(p.tools)))].sort();
 return <main className="min-h-screen bg-background">
 <div className="sticky top-[65px] z-40 border-b border-unit-border bg-white md:top-[81px]">
   <div className="relative mx-auto grid max-w-4xl grid-cols-2" aria-label="タイムライン">
     {[false,true].map(w=>{const active=worksTab===w;const expanded=active&&filterOpen;return <div key={String(w)} className="flex h-12 items-center justify-center">
       <button type="button" aria-pressed={active} onClick={()=>changeTab(w)} className={`h-full pl-5 pr-1 text-sm font-bold ${active?(w?"text-[#356B6E]":"text-[#B94B00]"):"text-unit-muted"}`}>{w?"作品":"募集"}</button>
       <button type="button" aria-label={`${w?"作品":"募集"}の絞り込み`} aria-expanded={expanded} aria-controls="timeline-filters" onClick={()=>toggleFilter(w)} className={`relative flex h-11 w-11 items-center justify-center ${active?(w?"text-[#356B6E]":"text-[#B94B00]"):"text-unit-muted"}`}>
         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-4 w-4 transition-transform duration-250 motion-reduce:transition-none ${expanded?"rotate-180":""}`}><path d="m6 9 6 6 6-6"/></svg>
         {hasFilters(w?wf:pf,w)&&<span className={`absolute right-2 top-3 h-1.5 w-1.5 rounded-full ${w?"bg-unit-teal":"bg-unit-orange"}`}/>}
       </button>
     </div>})}
     <div aria-hidden="true" className={`pointer-events-none absolute bottom-0 left-0 h-[3px] w-1/2 transition-transform duration-300 ease-out motion-reduce:transition-none ${worksTab?"translate-x-full bg-unit-teal":"bg-unit-orange"}`}/>
   </div>
   <TimelineFilter works={worksTab} value={worksTab?wf:pf} onChange={worksTab?setWf:setPf} tools={tools} roles={[...new Set((worksTab?works:posts).flatMap(p=>p.roles))]} open={filterOpen} onClose={()=>setFilterOpen(false)}/>
 </div>
 <div className="mx-auto max-w-4xl px-2 pb-24 pt-2 sm:px-5"><UniTGuide/><div id="unit-timeline" className="scroll-mt-32">
 {loading?<p className="py-10 text-center text-sm text-unit-muted">読み込み中...</p>:error?<p role="alert" className="p-4 text-sm text-red-700">{error}</p>:<div className="overflow-hidden" style={{height}} onTouchStart={e=>{if(e.touches.length===1)touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};else touch.current=null}} onTouchCancel={()=>{touch.current=null}} onTouchEnd={e=>{const start=touch.current;touch.current=null;if(!start)return;const end=e.changedTouches[0];if(!end)return;const dx=end.clientX-start.x,dy=end.clientY-start.y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.6)changeTab(dx<0)}}>
 <div className={`flex w-[200%] items-start transition-transform duration-[320ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${worksTab?"-translate-x-1/2":"translate-x-0"}`}>
 <div ref={postPanel} className="w-1/2 shrink-0 pb-2" inert={worksTab}><TimelineCards items={postItems}/></div><div ref={workPanel} className="w-1/2 shrink-0 pb-2" inert={!worksTab}><TimelineCards items={workItems}/></div></div></div>}
 </div></div><Link href={worksTab?"/works/new":"/posts/new"} aria-label={worksTab?"作品を投稿":"募集を投稿"} className={`fixed bottom-[calc(84px+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full text-3xl shadow-lg md:bottom-24 md:right-8 ${worksTab?"bg-unit-teal":"bg-unit-orange"}`}>＋</Link></main>
}
export default function Home(){return <AuthGuard><Suspense fallback={<p className="p-4">読み込み中...</p>}><HomeContent/></Suspense></AuthGuard>}
