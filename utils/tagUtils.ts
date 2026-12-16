// 文字列・旧データの配列を同じルールで分割する。
export function parseTags(value: string | readonly string[] | null | undefined): string[] {
  const seen = new Set<string>();
  return (typeof value === "string" ? [value] : value ?? [])
    .flatMap(part => part.split(/[,、，\r\n]+/))
    .map(part => part.trim().replace(/^[#＃]+/, "").trim())
    .filter(tag => {
      const key = tag.normalize("NFKC").toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
