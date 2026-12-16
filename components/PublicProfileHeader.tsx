"use client";
import { useState } from "react";
import type { UserProfile } from "../types/user";
import ProfileLayout from "./ProfileLayout";
import RoleBadge from "./RoleBadge";
import { parseTags } from "../utils/tagUtils";
function safeUrl(value:string){try{const url=new URL(value);return ["http:","https:"].includes(url.protocol)?url.href:null;}catch{return null;}}
export default function PublicProfileHeader({profile,photoURL}:{profile:UserProfile;photoURL?:string}){
 const [failed,setFailed]=useState(false);
 const name=profile.nickname||profile.name||"未設定ユーザー";
 const urls=(profile.portfolioUrls??[]).map(safeUrl).filter((url):url is string=>Boolean(url));
 return <ProfileLayout
  avatar={<div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary-light text-2xl font-bold text-[#356B6E]">{(profile.iconUrl||photoURL)&&!failed?<img src={profile.iconUrl||photoURL} alt="" className="h-full w-full object-cover" onError={()=>setFailed(true)}/>:Array.from(name)[0]}</div>}
  identity={<><h1 className="break-words text-xl font-black">{name}</h1><p className="break-all text-xs text-unit-muted">{profile.email}</p><p className="text-xs text-unit-muted">{[profile.grade,profile.seminar].filter(v=>v&&v!=="未設定").join(" ／ ")}</p></>}
  roles={<div className="flex flex-wrap gap-1.5">{(profile.roles??[]).map(role=><RoleBadge key={role} role={role==="その他"&&profile.otherRole?profile.otherRole:role}/>)}</div>}
  bio={profile.bio&&<p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{profile.bio}</p>}
  tools={<div className="flex flex-wrap gap-1.5">{parseTags(profile.tools).map(tag=><span key={tag} className="rounded-md bg-secondary-light px-2 py-1 text-xs text-[#356B6E]">#{tag}</span>)}</div>}
  portfolio={urls.length>0&&<div className="space-y-1 border-t border-unit-border pt-2">{urls.map((url,i)=><a key={`${url}-${i}`} href={url} target="_blank" rel="noopener noreferrer" className="block min-h-10 break-all py-2 text-sm font-bold text-[#356B6E]">ポートフォリオ {i+1} ↗</a>)}</div>}
 />;
}
