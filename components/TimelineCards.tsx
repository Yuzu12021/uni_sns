import PostCard from "./PostCard";
import WorkCard from "./WorkCard";
import type {Post} from "../types/post";
import type {Work} from "../types/work";
export default function TimelineCards({items}:{items:(Post|Work)[]}){return items.length?<div className="grid gap-3 sm:grid-cols-2">{items.map(item=>"genre" in item?<PostCard key={"p"+item.id} {...item}/>:<WorkCard key={"w"+item.id} work={item}/>)}</div>:<p className="rounded-xl border border-unit-border bg-white px-4 py-10 text-center text-sm text-unit-muted">条件に合う投稿はありません。</p>}
