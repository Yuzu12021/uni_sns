"use client";
import {useParams} from "next/navigation";
import ProfilePage from "../../../components/ProfilePage";
export default function Page(){const {uid}=useParams<{uid:string}>();return <ProfilePage key={uid} userId={uid}/>;}
