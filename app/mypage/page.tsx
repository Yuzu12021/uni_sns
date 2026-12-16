"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "../../components/AuthGuard";
import ProfilePage from "../../components/ProfilePage";
import { useAuthUser } from "../../hooks/useAuthUser";
export default function Page(){const {uid}=useAuthUser();const router=useRouter();useEffect(()=>{if(new URLSearchParams(window.location.search).get("edit")==="true")router.replace("/mypage/edit");},[router]);return <AuthGuard>{uid&&<ProfilePage key={uid} userId={uid}/>}</AuthGuard>;}
