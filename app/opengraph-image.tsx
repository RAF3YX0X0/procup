import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "ProCUP 2027";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ theme: "site_obsidian_procup", mark: "procup-trophy.svg", eyebrow: "Code · Under · Pressure", title: "Pro", titleAccent: "CUP", tight: true, year: "2027", subtitle: "AI Hackathon · Competitive Programming · Fintech", prize: "500,000" });
}
