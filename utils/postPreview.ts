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
