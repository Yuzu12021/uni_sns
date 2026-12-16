import type { Post } from "../types/post";
import type { Work } from "../types/work";
import { parseTags } from "./tagUtils";
export const normalize = (s: string) => s.normalize("NFKC").trim().toLowerCase();
export const toolsOf = parseTags;
export function tagsOf(item: Post | Work): string[] {
  return parseTags([
    ...("genre" in item ? parseTags(item.genre) : []),
    ...parseTags(item.tools),
    ...Array.from((item.description ?? "").matchAll(/(?:^|\s)[#＃]([^\s#＃]+)/g), m => m[1]),
  ]);
}
export function matches(item: Post | Work, keyword: string): boolean {
  const q = normalize(keyword);
  const tags = tagsOf(item).map(normalize);
  if (q.startsWith("#") && tags.includes(q.slice(1))) return true;
  return q.split(/\s+/).every(term => term.startsWith("#")
    ? tags.includes(term.slice(1))
    : [item.title, item.description, ...tags].some(s => normalize(s ?? "").includes(term)));
}
