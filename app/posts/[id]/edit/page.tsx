"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AuthGuard from "../../../../components/AuthGuard";
import RecruitmentForm from "../../../../components/RecruitmentForm";
import { useAuthUser } from "../../../../hooks/useAuthUser";
import { getPostById, updatePost } from "../../../../services/postService";
import type { Post } from "../../../../types/post";
export default function EditPostPage(){ return <AuthGuard><EditContent/></AuthGuard>; }
function EditContent(){
 const {id} = useParams<{id:string}>();
 const router=useRouter();
 const {uid,isAllowedUser}=useAuthUser();
 const [post,setPost]=useState<Post|null>(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 useEffect(()=>{let active=true;setLoading(true);setPost(null);setError("");
 getPostById(id).then(p=>{if(active){setPost(p);if(!p)setError("投稿が見つかりませんでした。");}}).catch(()=>{if(active)setError("投稿を取得できませんでした。");}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[id]);
 const back=()=>router.push(`/posts/${id}`);
 if(loading || error || !post || post.id!==id || post.ownerId!==uid || !isAllowedUser) return <main className="mx-auto max-w-3xl p-3"><p role="status">{loading?"読み込み中...":error||"この投稿を編集する権限がありません。"}</p><button className="mt-3 text-primary" onClick={back}>戻る</button></main>;
 return <RecruitmentForm key={id} mode="edit" initial={post} onCancel={back} onSave={async values=>{if(!uid||!isAllowedUser||post.ownerId!==uid)throw new Error("編集する権限がありません。");await updatePost(id,values);back();}}/>;
}
