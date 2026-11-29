import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "ProCUP 2027 Brand Ambassadors";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ theme: "site_obsidian_procup", mark: "procup-trophy.svg", eyebrow: "ProCUP 2027 · Brand", title: "AMBASSADORS", subtitle: "Represent ProCUP at your college or university" });
}
