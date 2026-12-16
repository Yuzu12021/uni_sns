export function postImages(text: string): {url:string; alt:string}[] {
  const images = Array.from(text.matchAll(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g), m => ({alt:m[1],url:m[2]}));
  return images.filter((image,index)=>images.findIndex(other=>other.url===image.url)===index);
}
export function validThumbnail(text:string,url?:string):string {
  return postImages(text).some(image=>image.url===url) ? url! : "";
}
export function postOverview(text:string):string {
  return text.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/^\s{0,3}(?:#{1,6}\s+|>\s*|[-*+]\s+|\d+\.\s+)/gm, "").replace(/\*\*|__|~~|`/g, "").replace(/\s+/g," ").trim();
}

// imageUrls が存在する投稿は新形式。空配列も新形式として扱う。
export function recruitmentImages(description: string, imageUrls?: string[]): string[] {
  return [...new Set((imageUrls ?? postImages(description).map(i => i.url)).filter(url => /^https?:\/\//i.test(url)))];
}
export function legacyPlainText(text: string): string {
  return text.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1 ($2)").replace(/\*\*|__|~~|`/g, "").trim();
}
