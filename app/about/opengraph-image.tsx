import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "About ProCUP 2027";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ theme: "site_obsidian_procup", mark: "procup-trophy.svg", eyebrow: "About us", title: "THE TEAM", subtitle: "MAJU CodeCraft × Tekno Fest" });
}
