"use client";
import {useEffect,useState} from "react";
import {getPosts} from "../services/postService";
import {getWorks} from "../services/workService";
import type {Post} from "../types/post";
import type {Work} from "../types/work";
export function useTimelineData(){const [posts,setPosts]=useState<Post[]>([]);const [works,setWorks]=useState<Work[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");useEffect(()=>{let active=true;Promise.all([getPosts(),getWorks()]).then(([p,w])=>{if(active){setPosts(p);setWorks(w)}}).catch(e=>{console.error(e);if(active)setError("投稿を取得できませんでした。")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);return {posts,works,loading,error}}
